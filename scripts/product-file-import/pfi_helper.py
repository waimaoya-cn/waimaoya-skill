#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
WaiMaoYa 商品文件导入 — Python 辅助工具

子命令:
  decode <in> <out.txt> [--encoding X]
        编码检测 / 解码 / 乱码修复，结果 JSON 输出到 stdout
  table  <in> <out.ndjson> [--sheet N|名称]
        xlsx/xls/ods 表格 → NDJSON（meta 作为首行），meta JSON 输出到 stdout

说明:
  - 编码探测优先级: BOM -> UTF-8(严格) -> GB18030(覆盖 GBK/GB2312) -> Big5/Shift-JIS/EUC-KR 评分 -> Latin-1 兜底
  - 乱码可逆修复（锟斤拷型 / Ã© 型）自动修复并标注 repaired=true
"""

import sys
import json
import os
import re
import codecs


BOM_TABLE = [
    (codecs.BOM_UTF8, "utf-8-sig"),
    (codecs.BOM_UTF16_LE, "utf-16-le"),
    (codecs.BOM_UTF16_BE, "utf-16-be"),
    (codecs.BOM_UTF32_LE, "utf-32-le"),
    (codecs.BOM_UTF32_BE, "utf-32-be"),
]

CTRL_RE = re.compile(r"[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]")
# 中日常用字判别（简体中文 vs 日文新字体/专用字），用于 CJK 多编码评分
CN_KANJI = set("价库图时圆贩卖当决发关广带并边变县录译丰开险职览觉检权应扩择压损益济废征复付返惠携舍援操搜齐摄击撤责债贡贝见页车马门东兰买动场历县厅换构机检样标桥梦台厅历")
JP_KANJI = set("価庫図時円販売当決発関広帯並辺変県録訳豊開険職覧覚検権応拡択押損益済廃徴復払戻恵携捨援操捜揃撮撃撤庁寛団単従収拡択捗斎桜沢渋瀬畑荘巣茨媛岡潟岐熊香佐崎埼鹿縄浜福岡働真実毎売買売価格")
MOJI_KEYS = ["锟斤拷", "烫烫烫"]
LATIN_MOJI_RE = re.compile(r"Ã[\x80-\xbf]|Â[\xa0-\xbf]")


def _badness(text):
    return len(CTRL_RE.findall(text)) + text.count("\ufffd")


def detect_and_decode(raw):
    """返回 (text, encoding, confidence, decode_errors)

    评分制：控制符/替换符为主，日文假名（かな）加分，
    严格解码优先于容错解码；解决 EUC-JP/Shift-JIS 与 GB18030 字节重叠时的误判。
    """
    for bom, enc in BOM_TABLE:
        if raw.startswith(bom):
            try:
                return raw.decode(enc), enc, 1.0, 0
            except UnicodeDecodeError:
                pass
    try:
        t = raw.decode("utf-8")
        if _badness(t) == 0 and "\ufffd" not in t:
            return t, "utf-8", 1.0, 0
    except UnicodeDecodeError:
        pass
    best = None
    for enc in ("gb18030", "euc_jp", "shift_jis", "big5", "euc_kr", "utf-16-le", "utf-16-be", "latin-1"):
        try:
            t = raw.decode(enc)
            strict = True
        except UnicodeDecodeError:
            try:
                t = raw.decode(enc, errors="replace")
                strict = False
            except Exception:
                continue
        bad = _badness(t)
        kana = len(re.findall(r"[\u3040-\u30ff]", t))
        jp_parts = len(re.findall(r"[のとはにがをで]", t))
        jp_kanji = sum(1 for ch in t if ch in JP_KANJI)
        cn_kanji = sum(1 for ch in t if ch in CN_KANJI)
        score = bad * 200 - kana * 2 - jp_kanji * 6 - jp_parts * 10 - cn_kanji * 6 + (0 if strict else 500)
        if best is None or score < best[0]:
            best = (score, strict, enc, t)
    if best is None:
        return raw.decode("latin-1", errors="replace"), "latin-1", 0.3, 0
    conf = 0.95 if best[1] else 0.6
    return best[3], best[2], conf, 0


def repair_mojibake(text, encoding):
    """尝试修复典型乱码；返回 (fixed_text, final_encoding) 或 None"""
    if "锟斤拷" in text or "锟斤" in text:
        try:
            fixed = text.encode("gb18030").decode("utf-8")
            if "\ufffd" not in fixed and not CTRL_RE.search(fixed):
                return fixed, "utf-8"
        except Exception:
            pass
    if encoding == "latin-1" or LATIN_MOJI_RE.search(text) or re.search(r"(?:[\u0080-\u00ff]{3,})", text):
        try:
            fixed = text.encode("latin-1").decode("utf-8")
            if "\ufffd" not in fixed and not CTRL_RE.search(fixed):
                return fixed, "utf-8"
        except Exception:
            pass
    return None


def cmd_decode(argv):
    src, dst = argv[0], argv[1]
    enc_override = None
    if "--encoding" in argv:
        enc_override = argv[argv.index("--encoding") + 1]
    raw = open(src, "rb").read()
    if enc_override:
        try:
            text = raw.decode(enc_override)
            enc, conf, errs = enc_override, 1.0, 0
        except UnicodeDecodeError as e:
            print(json.dumps({"error": "指定编码解码失败: %s" % e}, ensure_ascii=False))
            sys.exit(2)
    else:
        text, enc, conf, errs = detect_and_decode(raw)
    repaired = False
    fixed = repair_mojibake(text, enc)
    if fixed:
        text, enc, repaired = fixed[0], fixed[1], True
        conf = 0.9
    garbled = "\ufffd" in text or any(k in text for k in MOJI_KEYS) or bool(CTRL_RE.search(text))
    samples = []
    for m in list(re.finditer(r".{0,12}[\ufffd锟].{0,12}", text))[:5]:
        samples.append(m.group(0).replace("\n", "\\n"))
    if len(samples) < 5 and CTRL_RE.search(text):
        m = CTRL_RE.search(text)
        start = max(0, m.start() - 12)
        samples.append(text[start : m.end() + 12].replace("\n", "\\n"))
    with open(dst, "w", encoding="utf-8", newline="") as f:
        f.write(text)
    result = {
        "encoding": enc,
        "encodingConfidence": conf,
        "decodeErrors": errs,
        "repaired": repaired,
        "garbled": garbled,
        "garbledSamples": samples[:5],
        "bytes": len(raw),
        "out": dst,
    }
    print(json.dumps(result, ensure_ascii=False))


def _find_header_row(rows):
    best = -1
    best_score = -1.0
    for i, row in enumerate(rows[:100]):
        cells = [c for c in row if c is not None and str(c).strip() != ""]
        if len(cells) < 2:
            continue
        ratio = len(cells) / max(len(row), 1)
        types = set()
        numeric = 0
        for c in cells:
            t = type(c).__name__
            types.add(t)
            if t == "int" or t == "float":
                numeric += 1
        # 表头通常是全字符串；混合类型加分弱化，数字占比则减分
        score = ratio
        if len(types) >= 2:
            score += 0.1
        else:
            score += 0.2
        score -= (numeric / max(len(cells), 1)) * 0.5
        if score > best_score:
            best_score = score
            best = i
    return best


def _clean(v):
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        return int(v)
    return v


def cmd_table(argv):
    src = argv[0]
    out = argv[1]
    sheet_sel = None
    max_rows = None
    if "--sheet" in argv:
        sheet_sel = argv[argv.index("--sheet") + 1]
    if "--max-rows" in argv:
        max_rows = int(argv[argv.index("--max-rows") + 1])
    ext = os.path.splitext(src)[1].lower()
    sheet_names = []
    rows = None
    note = ""
    try:
        if ext == ".xlsx":
            from openpyxl import load_workbook

            wb = load_workbook(src, read_only=True, data_only=True)
            sheet_names = list(wb.sheetnames)
            name = sheet_sel if sheet_sel in sheet_names else (sheet_sel if sheet_sel else sheet_names[0])
            if sheet_sel and sheet_sel not in sheet_names:
                try:
                    name = sheet_names[int(sheet_sel)]
                except Exception:
                    print(json.dumps({"error": "sheet 不存在: %s，可用: %s" % (sheet_sel, sheet_names)}, ensure_ascii=False))
                    sys.exit(2)
            ws = wb[name]
            dim_row = ws.max_row or 0
            dim_col = ws.max_column or 0
            if dim_row * dim_col <= 200:
                # 维度元数据可能损坏（如仅 A1），改用普通模式重读
                wb.close()
                wb = load_workbook(src, read_only=False, data_only=True)
                ws = wb[name]
            raw_rows = []
            for i, row in enumerate(ws.iter_rows(values_only=True)):
                raw_rows.append(list(row))
                if max_rows and i + 1 >= max_rows:
                    break
            rows = raw_rows
            if len(sheet_names) > 1 and not sheet_sel:
                note = "多 sheet：默认取第一个 %s，可用 --sheet 指定" % name
        else:
            import pandas as pd

            nrows = max_rows if max_rows else None
            if sheet_sel:
                df = pd.read_excel(src, sheet_name=sheet_sel, header=None, nrows=nrows)
            else:
                xl = pd.ExcelFile(src)
                sheet_names = list(xl.sheet_names)
                df = pd.read_excel(src, sheet_name=0, header=None, nrows=nrows)
            rows = df.values.tolist()
            if len(sheet_names) > 1 and not sheet_sel:
                note = "多 sheet：默认取第一个，可用 --sheet 指定"
    except ImportError as e:
        print(json.dumps({"error": "缺少解析库: %s（xlsx 需要 openpyxl；xls 需要 xlrd；ods 需要 odfpy）" % e}, ensure_ascii=False))
        sys.exit(2)
    except Exception as e:
        print(json.dumps({"error": "表格解析失败: %s" % e}, ensure_ascii=False))
        sys.exit(2)

    if rows is None:
        print(json.dumps({"error": "未读取到任何数据"}, ensure_ascii=False))
        sys.exit(2)
    hdr_idx = _find_header_row(rows)
    if hdr_idx < 0:
        print(json.dumps({"error": "未找到表头行（前置说明行过多或表格为空）"}, ensure_ascii=False))
        sys.exit(2)
    headers = [_clean(c) for c in rows[hdr_idx]]
    header_set = set()
    for i, h in enumerate(headers):
        key = str(h).strip()
        if key == "":
            key = "col%d" % (i + 1)
        n = 2
        while key in header_set:
            key = "%s_%d" % (str(h).strip() or ("col%d" % (i + 1)), n)
            n += 1
        header_set.add(key)
        headers[i] = key
    meta = {
        "type": "meta",
        "format": "table",
        "source": src,
        "sheet": sheet_names[0] if sheet_names else "",
        "sheets": sheet_names,
        "headers": headers,
        "headerRow": hdr_idx + 1,
        "note": note,
    }
    with open(out, "w", encoding="utf-8", newline="") as f:
        f.write(json.dumps(meta, ensure_ascii=False) + "\n")
        for i, row in enumerate(rows[hdr_idx + 1 :], start=hdr_idx + 2):
            values = {}
            non_empty = 0
            for j, h in enumerate(headers):
                v = _clean(row[j]) if j < len(row) else ""
                if v != "":
                    non_empty += 1
                values[h] = v
            if non_empty == 0:
                continue
            f.write(json.dumps({"type": "row", "_row": i, "values": values}, ensure_ascii=False) + "\n")
    print(json.dumps(meta, ensure_ascii=False))


def main():
    # Windows 管道下强制 UTF-8 输出，避免中文 meta 被控制台编码破坏
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        try:
            sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
        except Exception:
            pass
    if len(sys.argv) < 2:
        print("用法: pfi_helper.py decode|table ...")
        sys.exit(2)
    cmd = sys.argv[1]
    try:
        if cmd == "decode":
            cmd_decode(sys.argv[2:])
        elif cmd == "table":
            cmd_table(sys.argv[2:])
        else:
            print("未知子命令: %s" % cmd)
            sys.exit(2)
    except BrokenPipeError:
        sys.exit(0)


if __name__ == "__main__":
    main()

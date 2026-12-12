#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
WaiMaoYa Skill 发版工具 —— 解压 → 覆盖 → 提交 → 打 tag → 发 Release → 传附件 → SHA256 三方校验

用法（在仓库任意位置均可执行，脚本自行定位仓库根）：
    tools/release.sh 6.1.0 --dry-run          # 只比对 + 前置自检，不写不推
    tools/release.sh 6.1.0 --zip 原始skill包/waimaoya_skill_v6.zip
    tools/release.sh 6.1.0                    # 真正发版

环境变量：WB_ROOT（发版素材根，含 原始skill包/）、WB_REPO（仓库工作副本）、WB_ZIPS

设计要点：
  · 本文件是唯一真源（<repo>/tools/release.py），D:\外贸鸭\外贸鸭Skill\release.py 只是转发壳
  · 仓库地址从 git remote 实时解析，账号改名后无需改脚本
  · 覆盖时保留仓库自有文件（README / LICENSE / .github / assets / .gitignore / tools），
    发布会把它们冲掉的隐患被显式挡住
  · 包内已删除的文件会被同步删除，避免旧文档残留
  · 有未提交改动时直接中止，绝不动用户遗留的 WIP
  · [PRE] 前置自检全部前移到写入之前：工作区干净 / 本地与远端同步 / tag 未被占用 /
    Release 未存在 / 包内版本号与目标一致 / 入口文件齐全。任一项不过即中止，不产生半成品提交
  · 发版后匿名下载附件并比对 SHA256，三方一致才算成功
  · 发布记录与 Release 正文的校验段由脚本生成（体积 + SHA256 一律取自实际文件），
    不手写哈希或字节数；两者都在提交之前写好，保证 tag 指向的提交里就带着自己那一行
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = os.environ.get("WB_ROOT", r"D:/外贸鸭/外贸鸭Skill")
_HERE = os.path.dirname(os.path.abspath(__file__))
# 本文件是发版工具的**唯一真源**，位于 <repo>/tools/ 下；据此反推仓库根，
# 避免「D 盘一份、仓库一份」两份副本漂移。
_DERIVED_REPO = (os.path.dirname(_HERE)
                 if os.path.basename(_HERE) == "tools" else os.path.join(ROOT, "git", "waimaoya-skill"))
REPO = os.environ.get("WB_REPO", _DERIVED_REPO)
ZIPS = os.environ.get("WB_ZIPS", os.path.join(ROOT, "原始skill包"))

# 仓库自有、发布包内没有、绝不能被覆盖或删除的文件
PROTECTED = {".git", ".github", ".gitignore", ".gitattributes", "README.md", "RELEASES.md",
             "LICENSE", "assets", "tools"}


# ---------- 基础工具 ----------
def run(cmd, cwd=None, inp=None):
    p = subprocess.run(cmd, cwd=cwd, input=inp, capture_output=True,
                       text=True, encoding="utf-8", errors="replace")
    return p.returncode, (p.stdout or "").strip(), (p.stderr or "").strip()


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def norm(path):
    """按行尾归一读取：文本文件 CRLF→LF，二进制原样。用于判断"内容是否真的变了"。"""
    with open(path, "rb") as f:
        b = f.read()
    if b"\x00" in b[:8192]:      # 二进制
        return b
    return b.replace(b"\r\n", b"\n")


# ---------- 发布记录（RELEASES.md）与 Release 正文校验段 ----------
RELEASES_DOC = "RELEASES.md"

RELEASES_TMPL = """# 发布记录

发布版以 **Git tag + Release 附件**为准，附件命名 `waimaoya_skill_vX.Y.Z.zip`。本文件登记每个发布包的体积与 SHA256，用于下载后自证「拿到的是官方原始包」。

## 一、发布版一览

| 版本 | 包名（目录名） | Release 附件 | 体积 | SHA256 | 发布日期 | 发布入口 |
| --- | --- | --- | ---: | --- | --- | --- |
"""

VERIFY_HEAD = "## 校验"


def today():
    """发布日期（本地时区）。表格只精确到日：附件发布的分钟级时间以 Release 页面为准。"""
    return time.strftime("%Y-%m-%d")


def pkg_name(tmp):
    pj = os.path.join(tmp, "package.json")
    if os.path.isfile(pj):
        try:
            return json.load(open(pj, encoding="utf-8")).get("name") or "—"
        except Exception:
            pass
    return "—"


def releases_upsert(text, ver, name, aname, size, zsha, tag, owner, repo):
    """在 RELEASES.md 的版本表里插入或更新一行；返回 (新文本, 动作)。

    体积与 SHA256 只从实际文件取，不接受手写值——手抄 64 位哈希出错时，
    下载者按文档校验会误判「包被篡改」，这类事故比版本号写错更伤信任。
    """
    row = (f"| **{ver}** | `{name}` | `{aname}` | {size:,} B | `{zsha}` | {today()} | "
           f"[{tag}](https://github.com/{owner}/{repo}/releases/tag/{tag}) |")
    text = text or RELEASES_TMPL
    lines = text.splitlines()

    hdr = next((i for i, l in enumerate(lines) if l.strip().startswith("| 版本")), None)
    if hdr is None:                      # 文件存在但没有版本表：补表头
        lines = RELEASES_TMPL.rstrip("\n").splitlines() + [""] + lines
        hdr = next(i for i, l in enumerate(lines) if l.strip().startswith("| 版本"))

    start = hdr + 2                      # 跳过分隔行
    end = start
    while end < len(lines) and lines[end].strip().startswith("|"):
        end += 1

    hit = None
    for k in range(start, end):
        cells = lines[k].split("|")
        first = cells[1] if len(cells) > 1 else ""
        if first.strip().strip("*` ") == ver:
            hit = k
    if hit is not None:
        lines[hit] = row
        action = "更新"
    else:
        lines.insert(start, row)
        action = "新增"

    out = "\n".join(lines)
    out = re.sub(r"现行版本：\*\*[\d.]+\*\*", f"现行版本：**{ver}**", out)
    if "现行版本：" not in out:          # 首次生成：补一行现行版本
        out = out.replace("## 一、发布版一览", f"现行版本：**{ver}**。`main` 分支为源码主干。\n\n## 一、发布版一览", 1)
    return (out if out.endswith("\n") else out + "\n"), action


def verify_section(aname, size, zsha, owner, repo):
    return (
        "## 校验\n\n"
        f"- 附件：`{aname}`，体积 **{size:,} 字节**\n"
        f"- SHA256：`{zsha}`\n"
        f"- 自证方法：`sha256sum {aname}`（macOS `shasum -a 256`；"
        f"Windows `Get-FileHash .\\{aname} -Algorithm SHA256`），"
        "结果与上面逐字符一致，即为官方发布的原始包\n"
        f"- 全部版本与校验值对照见 [RELEASES.md](https://github.com/{owner}/{repo}/blob/main/{RELEASES_DOC})\n\n"
    )


def with_verify_section(body, section):
    """把校验段放进正文：已有同名小节则整段替换，否则插在「许可」前（无则追加）。"""
    if VERIFY_HEAD in body:
        i = body.index(VERIFY_HEAD)
        m = re.search(r"(?m)^## ", body[i + len(VERIFY_HEAD):])
        j = i + len(VERIFY_HEAD) + m.start() if m else len(body)
        return body[:i] + section + body[j:]
    for anchor in ("## 许可", "## 安装"):
        if anchor in body:
            k = body.index(anchor)
            return body[:k] + section + body[k:]
    return body.rstrip() + "\n\n" + section


def load_notes(args, ver, tag, zp, zsha):
    for cand in (args.notes, os.path.join(REPO, "changelog", f"{ver}.md"),
                 os.path.join(REPO, "changelog", f"{tag}.md")):
        if cand and os.path.isfile(cand):
            return open(cand, encoding="utf-8").read()
    return f"## {ver}\n\n发布包 {os.path.basename(zp)}\n\nSHA256 `{zsha}`"


def token():
    rc, out, err = run(["git", "credential", "fill"], cwd=REPO,
                       inp="protocol=https\nhost=github.com\n\n")
    for line in out.splitlines():
        if line.startswith("password="):
            return line[len("password="):].strip()
    sys.exit("✗ 读不到 GitHub 凭据，请先执行一次 git push 完成登录")


def api(method, path, body=None, base="https://api.github.com"):
    args = ["curl", "-s", "-X", method,
            "-H", f"Authorization: Bearer {token()}",
            "-H", "Accept: application/vnd.github+json",
            "-H", "Content-Type: application/json"]
    if body is not None:
        args += ["--data-binary", json.dumps(body, ensure_ascii=False)]
    args.append(base + path)
    rc, out, err = run(args)
    try:
        return json.loads(out)
    except Exception:
        return {"_raw": out[:600], "_err": err}


def owner_repo():
    rc, out, err = run(["git", "remote", "get-url", "origin"], cwd=REPO)
    if rc != 0:
        sys.exit("✗ 读取 git remote 失败：" + err)
    m = re.search(r"[:/]([^/:]+)/([^/]+?)(?:\.git)?$", out)
    if not m:
        sys.exit("✗ 无法解析仓库地址：" + out)
    return m.group(1), m.group(2)


def preflight(owner, repo, tag, ver, tmp):
    """真发版前置自检：任何一条 fatal 都必须在写入前拦下，避免留下半成品提交。

    核心是「撞车检测」——tag 已存在时若先覆盖再打 tag，会在 push 成功、tag 失败处停住，
    仓库里留下一个没有 Release 的半成品提交。所以这里全部前移。
    """
    fatals, warns = [], []

    # 1) 工作区干净
    rc, out, _ = run(["git", "status", "--porcelain"], cwd=REPO)
    if out:
        fatals.append(f"工作区有 {len(out.splitlines())} 个未提交改动（先处理，脚本绝不动你的 WIP）")

    # 2) 本地与远端同步（否则 push 会被拒或产生分叉）
    rc, head, _ = run(["git", "rev-parse", "HEAD"], cwd=REPO)
    rc2, rem, _ = run(["git", "ls-remote", "origin", "refs/heads/main"], cwd=REPO)
    remote_sha = rem.split()[0] if rem.strip() else ""
    if not remote_sha:
        warns.append("读不到 origin/main，跳过同步检查（网络或权限？）")
    elif head != remote_sha:
        fatals.append(f"本地 HEAD {head[:8]} ≠ origin/main {remote_sha[:8]}，先 pull 再发版")

    # 3) tag 是否已被占用（最常见撞车点）
    rc, t, _ = run(["git", "ls-remote", "--tags", "origin", f"refs/tags/{tag}"], cwd=REPO)
    tags_hit = [ln for ln in t.splitlines() if ln.strip().endswith(f"refs/tags/{tag}")]
    if tags_hit:
        fatals.append(f"tag {tag} 已在远端存在 —— 换新版本号，或先删 tag 再发")

    # 4) Release 是否已存在
    rel = api("GET", f"/repos/{owner}/{repo}/releases/tags/{tag}")
    if rel.get("id"):
        fatals.append(f"Release {tag} 已存在（id {rel['id']}，附件 {len(rel.get('assets') or [])} 个）")
    elif rel.get("_raw") and "Not Found" not in json.dumps(rel, ensure_ascii=False):
        warns.append("Release 查询异常：" + json.dumps(rel, ensure_ascii=False)[:150])

    # 5) 包内版本号必须与目标版本一致（不一致=拿错包，最危险的一种）
    pj = os.path.join(tmp, "package.json")
    if os.path.isfile(pj):
        try:
            v = json.load(open(pj, encoding="utf-8")).get("version")
            if not v:
                warns.append("package.json 无 version 字段")
            elif v != ver:
                fatals.append(f"package.json version={v} ≠ 目标 {ver}（可能拿错包）")
        except Exception as e:
            fatals.append(f"package.json 解析失败：{e}")
    else:
        warns.append("包内没有 package.json，跳过版本校验")

    sk = os.path.join(tmp, "SKILL.md")
    if os.path.isfile(sk):
        m = re.search(r'metadata:\s*\n\s*version:\s*"([^"]+)"', open(sk, encoding="utf-8").read())
        if not m:
            warns.append("SKILL.md 未找到 metadata.version")
        elif m.group(1) != ver:
            fatals.append(f"SKILL.md metadata.version={m.group(1)} ≠ 目标 {ver}")

    # 6) 包自身完整性：入口与安装说明在
    for need in ("SKILL.md", "INSTALL.md"):
        if need not in walk(tmp):
            fatals.append(f"包内缺少 {need}（包可能不完整）")

    return fatals, warns


# ---------- 包与仓库比对 ----------
def walk(root, skip=()):
    out = set()
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in skip]
        for f in filenames:
            rel = os.path.relpath(os.path.join(dirpath, f), root).replace("\\", "/")
            out.add(rel)
    return out


def top_of(rel):
    return rel.split("/")[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("version", help="版本号，如 6.1.0（可带 v）")
    ap.add_argument("--zip", dest="zip_path", help="发布包路径，缺省自动挑最新匹配包")
    ap.add_argument("--notes", help="Release 说明文件（md），缺省用 changelog/<版本>.md")
    ap.add_argument("--dry-run", action="store_true", help="只比对，不写入不推送")
    ap.add_argument("--no-delete", action="store_true", help="不删除仓库中包内已不存在的文件")
    args = ap.parse_args()

    ver = args.version.lstrip("vV")
    tag = "v" + ver
    owner, repo = owner_repo()

    print("=" * 64)
    print(f" 发版 {tag}  →  {owner}/{repo}")
    print("=" * 64)

    # 1) 工作区必须干净
    rc, out, _ = run(["git", "status", "--porcelain"], cwd=REPO)
    if out and not args.dry_run:
        print("✗ 工作区有未提交改动，已中止（不会动你遗留的内容）：")
        for line in out.splitlines()[:12]:
            print("   ", line)
        print("\n  处理完再发版，或用 --dry-run 先看比对结果。")
        return 1

    # 2) 定位发布包
    zp = args.zip_path
    if not zp:
        major = ver.split(".")[0]
        cands = [os.path.join(ZIPS, f) for f in os.listdir(ZIPS)
                 if f.endswith(".zip") and f"v{major}" in f]
        if not cands:
            print(f"✗ 在 {ZIPS} 下找不到含 v{major} 的 zip，请用 --zip 指定")
            return 1
        zp = max(cands, key=os.path.getmtime)
    if not os.path.isfile(zp):
        print("✗ 发布包不存在：", zp)
        return 1
    zsha = sha256(zp)
    print(f"[1/6] 发布包：{os.path.basename(zp)}  {os.path.getsize(zp):,} 字节")
    print(f"      SHA256 {zsha}")

    # 3) 解压
    tmp = tempfile.mkdtemp(prefix="waimaoya-release-")
    rc, out, err = run(["unzip", "-q", "-o", zp, "-d", tmp])
    if rc != 0:
        print("✗ 解压失败：", err or out)
        return 1
    pkg = walk(tmp)
    print(f"[2/6] 包内文件 {len(pkg)} 个")

    # 3.5) 真发版前置自检（全部前移到写入之前）
    fatals, warns = preflight(owner, repo, tag, ver, tmp)
    print(f"[PRE] 前置自检：{len(fatals)} 项阻断｜{len(warns)} 项提示")
    for f in fatals:
        print("      ✗ " + f)
    for w in warns:
        print("      ⚠ " + w)
    if fatals and not args.dry_run:
        shutil.rmtree(tmp, ignore_errors=True)
        print("\n✗ 已中止：未写入任何文件、未提交、未打 tag。")
        print("  以上阻断项修完再发版；或先 --dry-run 查看比对结果。")
        return 1
    if fatals and args.dry_run:
        print("      （dry-run：仅告警，真发版会在此中止）")

    # 4) 比对
    held = walk(REPO, skip={".git"})
    to_write = sorted(r for r in pkg if top_of(r) not in PROTECTED)
    blocked = sorted(r for r in pkg if top_of(r) in PROTECTED)
    protected_now = {r for r in held if top_of(r) in PROTECTED}
    to_delete = [] if args.no_delete else sorted((held - pkg) - protected_now)

    # 区分 新增 / 修改 / 未变，让比对结果有信息量
    added, changed, same = [], [], 0
    for rel in to_write:
        dst = os.path.join(REPO, rel.replace("/", os.sep))
        src = os.path.join(tmp, rel.replace("/", os.sep))
        if not os.path.isfile(dst):
            added.append(rel)
        elif norm(dst) != norm(src):
            changed.append(rel)
        else:
            same += 1

    print(f"[3/6] 新增 {len(added)}｜修改 {len(changed)}｜未变 {same}｜"
          f"待删除 {len(to_delete)}｜跳过（仓库自有）{len(blocked)}")
    if added[:5]:
        print("      新增示例：", "、".join(added[:5]))
    if changed[:5]:
        print("      修改示例：", "、".join(changed[:5]))
    if to_delete:
        print("      将要删除（包内已无）：")
        for f in to_delete[:10]:
            print("        -", f)
        if len(to_delete) > 10:
            print(f"        … 共 {len(to_delete)} 个")
    for f in blocked[:5]:
        print("      保留仓库自有文件：", f)

    # 5) 版本一致性已在 [PRE] 前置自检里校验，这里不再重复

    # 4.5) 生成发布记录行与 Release 正文校验段（体积/哈希均取自实际文件）
    #      必须在提交之前生成：tag 指向的那个提交里就该包含自己这一行
    doc_path = os.path.join(REPO, RELEASES_DOC)
    doc_old = open(doc_path, encoding="utf-8").read() if os.path.isfile(doc_path) else ""
    doc_new, row_action = releases_upsert(doc_old, ver, pkg_name(tmp), os.path.basename(zp),
                                          os.path.getsize(zp), zsha, tag, owner, repo)
    notes = with_verify_section(
        load_notes(args, ver, tag, zp, zsha),
        verify_section(os.path.basename(zp), os.path.getsize(zp), zsha, owner, repo))
    doc_changed = doc_new != doc_old
    print(f"[3.5/6] {RELEASES_DOC}：版本行 {row_action}"
          + ("（内容有变化，将随发版提交）" if doc_changed else "（内容无变化）")
          + f"｜Release 正文含「校验」段 {len(notes)} 字符")

    if args.dry_run:
        print("[4/6] dry-run：未写入、未提交、未推送")
        print("      将写入的版本行：")
        for line in doc_new.splitlines():
            if line.startswith("|") and f"**{ver}**" in line:
                print("        " + line)
        shutil.rmtree(tmp, ignore_errors=True)
        print("\n结果：比对完成。去掉 --dry-run 即执行发版。")
        return 0

    # 6) 落地写入
    for rel in to_write:
        dst = os.path.join(REPO, rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(os.path.join(tmp, rel.replace("/", os.sep)), dst)
    for rel in to_delete:
        try:
            os.remove(os.path.join(REPO, rel.replace("/", os.sep)))
        except OSError as e:
            print("      ⚠ 删除失败", rel, e)
    shutil.rmtree(tmp, ignore_errors=True)
    # 清理空目录
    for dirpath, dirnames, filenames in os.walk(REPO, topdown=False):
        if ".git" in dirpath.split(os.sep):
            continue
        if not dirnames and not filenames and os.path.abspath(dirpath) != os.path.abspath(REPO):
            try:
                os.rmdir(dirpath)
            except OSError:
                pass
    print(f"[4/6] ✓ 已写入 {len(to_write)} 个文件，删除 {len(to_delete)} 个")

    # 7) 提交推送（发布记录随发版一起提交，保证 tag 内容自洽）
    if doc_changed:
        with open(doc_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(doc_new)
        print(f"      {RELEASES_DOC} 已更新（{row_action} {ver} 行）")
    run(["git", "add", "-A"], cwd=REPO)
    rc, out, _ = run(["git", "status", "--porcelain"], cwd=REPO)
    if not out:
        print("[5/6] 内容与仓库一致，无提交")
    else:
        msg = f"release: 导入 Skill {tag} 发布包\n\n- 源文件 {os.path.basename(zp)}\n- SHA256 {zsha}"
        rc, o, e = run(["git", "commit", "-m", msg], cwd=REPO)
        print("[5/6] commit:", "OK" if rc == 0 else "✗ " + e[:200])
        rc, o, e = run(["git", "push", "origin", "HEAD"], cwd=REPO)
        print("      push  :", "OK" if rc == 0 else "✗ " + (e or o)[:300])
        if rc != 0:
            return 1
        run(["git", "tag", "-f", "-a", tag, "-m", f"WaiMaoYa Skill {tag}"], cwd=REPO)
        rc, o, e = run(["git", "push", "-f", "origin", tag], cwd=REPO)
        print("      tag   :", "OK" if rc == 0 else "✗ " + (e or o)[:300])

    # 8) Release（正文已在上方生成，含「校验」段）
    rel = api("GET", f"/repos/{owner}/{repo}/releases/tags/{tag}")
    payload = {"tag_name": tag, "name": f"WaiMaoYa 独立站管家 Skill {tag}",
               "body": notes, "draft": False, "prerelease": False}
    if rel.get("id"):
        r = api("PATCH", f"/repos/{owner}/{repo}/releases/{rel['id']}", {"body": notes,
                                                                        "name": payload["name"]})
        rid = rel["id"]
        print(f"[6/6] Release {tag} 已存在，更新说明" + ("" if not r.get("message") else " ✗ " + r["message"]))
    else:
        r = api("POST", f"/repos/{owner}/{repo}/releases", payload)
        rid = r.get("id")
        print(f"[6/6] Release {tag} " + ("创建成功" if rid else "✗ " + json.dumps(r, ensure_ascii=False)[:300]))
        if not rid:
            return 1

    # 9) 传附件（同名先删）
    aname = os.path.basename(zp)
    cur = api("GET", f"/repos/{owner}/{repo}/releases/{rid}/assets")
    for a in (cur if isinstance(cur, list) else []):
        if a.get("name") == aname:
            api("DELETE", f"/repos/{owner}/{repo}/releases/assets/{a['id']}")
            print("      旧同名附件已删除")
    # 附件走二进制上传，单独处理
    tok = token()
    rc, out, err = run(["curl", "-s", "-X", "POST",
                        "-H", f"Authorization: Bearer {tok}",
                        "-H", "Content-Type: application/zip",
                        "--data-binary", "@" + zp,
                        f"https://uploads.github.com/repos/{owner}/{repo}/releases/{rid}/assets?name={aname}"])
    try:
        asset = json.loads(out)
    except Exception:
        asset = {}
    if asset.get("state") == "uploaded":
        print(f"      附件 {aname} {asset.get('size'):,} 字节 已上传")
    else:
        print("      ✗ 附件上传失败：", out[:300])
        return 1

    # 10) 匿名下载比对
    url = asset.get("browser_download_url")
    rc, out, err = run(["curl", "-sL", "-o", os.path.join(tempfile.gettempdir(), "_verify.zip"), url])
    local_h = sha256(os.path.join(tempfile.gettempdir(), "_verify.zip"))
    ok = local_h == zsha
    print()
    print("=" * 64)
    print(f" 本地包   {zsha}")
    print(f" 线上附件 {local_h}   {'✓ 一致' if ok else '✗ 不一致'}")
    print(f" Release  https://github.com/{owner}/{repo}/releases/tag/{tag}")
    print("=" * 64)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

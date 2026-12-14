#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""tools/release.py 里「发布记录 / Release 校验段」两个纯函数的回归测试。

只测拼装逻辑，不联网、不写仓库文件：

    python tools/test_release_docs.py       # 退出码 0 通过，1 失败

覆盖点（都是发版时会真的踩到的）：
  · 新版本行插在表头之后，旧版本行保持原序
  · 同版本重复发版只更新不新增（幂等）
  · 把已发布的版本写回已登记的文件，应逐字节还原（格式自洽）
  · 首版无 RELEASES.md 时能生成表头与「现行版本」行
  · 校验段插在「许可」前；重复调用只替换不堆叠；无锚点时追加
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("rel", os.path.join(HERE, "release.py"))
rel = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rel)

HASH = "b0c7a01fd39ef0587b7018f99b48cbfe090eb424087d3580456db4bb2d38f8f3"
SRC = "# 发布记录\n\n现行版本：**6.0.0**。`main` 分支为源码主干。\n\n## 一、发布版一览\n\n"
SRC += ("| 版本 | 包名（目录名） | Release 附件 | 体积 | SHA256 | 发布日期 | 发布入口 |\n"
        "| --- | --- | --- | ---: | --- | --- | --- |\n"
        f"| **6.0.0** | `pkg-v6` | `x_v6.zip` | 5,374,508 B | `{HASH}` | {rel.today()} | [v6.0.0](u) |\n"
        "| 5.0.0 | `pkg-v5` | `x_v5.zip` | 5,282,146 B | `cc` | — | 未发布 |\n")

fails = []


def check(name, cond, extra=""):
    print(("  ✓ " if cond else "  ✗ ") + name + ("" if cond else "  " + extra))
    if not cond:
        fails.append(name)


def rows(text):
    return [l.split("|")[1].strip() for l in text.splitlines()
            if l.startswith("| **") or l.startswith("| 5.0.0")]


def main():
    def ups(text, ver):
        return rel.releases_upsert(text, ver, "pkg-v6", "x_v6.zip", 100, "ab" * 32,
                                   "v" + ver, "o", "r")

    print("[1] 新增版本行")
    new, act = ups(SRC, "6.1.0")
    check("动作=新增", act == "新增")
    check("新行在最上", rows(new)[0] == "**6.1.0**", str(rows(new)))
    check("旧行顺序不变", rows(new)[1:] == ["**6.0.0**", "5.0.0"], str(rows(new)))
    check("现行版本已更新", "现行版本：**6.1.0**" in new)
    check("体积/哈希来自入参", "100 B" in new and "ab" * 32 in new)

    print("[2] 同版本重复只更新")
    again, act2 = ups(new, "6.1.0")
    check("动作=更新", act2 == "更新")
    check("行数不增", len(rows(again)) == 3)
    check("结果幂等", again == new)

    print("[3] 格式自洽（写回已发布版本应还原原文件）")
    back, _ = rel.releases_upsert(SRC, "6.0.0", "pkg-v6", "x_v6.zip", 5374508, HASH, "v6.0.0", "o", "r")
    # 唯一允许的差异是「发布入口」由占位符换成完整 Release 链接
    normed = back.replace("[v6.0.0](https://github.com/o/r/releases/tag/v6.0.0)", "[v6.0.0](u)")
    check("除链接外逐字节一致", normed == SRC)

    print("[4] 首版生成")
    zero, act3 = ups("", "7.0.0")
    check("动作=新增", act3 == "新增")
    check("有表头", "| 版本 |" in zero)
    check("有现行版本行", "现行版本：**7.0.0**" in zero)

    print("[5] 校验段")
    sec = rel.verify_section("x_v6.zip", 5374508, HASH, "o", "r")
    check("含体积", "5,374,508" in sec)
    check("含哈希", HASH in sec)
    check("含 sha256sum 命令", "sha256sum x_v6.zip" in sec)
    check("含 PowerShell 命令", "Get-FileHash .\\x_v6.zip" in sec)
    body = "## 6.0.0\n\n- 变更\n\n## 安装\n\n解压\n\n## 许可\n\nMIT"
    one = rel.with_verify_section(body, sec)
    check("插在许可前", one.index("## 校验") < one.index("## 许可"))
    check("只有一段", one.count("## 校验") == 1)
    check("正文未丢", "## 安装" in one and "MIT" in one)
    two = rel.with_verify_section(one, sec)
    check("重复调用不堆叠", two.count("## 校验") == 1 and two == one)
    three = rel.with_verify_section("## 6.0.0\n\n无小节", sec)
    check("无锚点追加", three.count("## 校验") == 1)

    print()
    if fails:
        print(f"✗ {len(fails)} 项失败：" + "、".join(fails))
        return 1
    print("✓ 全部通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())

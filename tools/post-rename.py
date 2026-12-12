#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
GitHub 用户名 vospc88-bot -> waimaoya 改名后的收尾脚本（幂等）

前提：账号名已在网页 Settings -> Account -> Change username 改成 waimaoya。
      用户名变更不开放 REST API（PATCH /user 的 body 参数里没有 login），必须网页操作。

改名后必须一起处理的连带项（漏掉任何一条都会出问题）：
  1) 主页仓库改名 vospc88-bot -> waimaoya —— 仓库名 != 用户名时主页 README 静默不渲染
  2) 两个本地克隆的 remote 地址（旧 URL 靠重定向能撑，但旧名被抢注即失效）
  3) 提交身份邮箱换成 ID 型 noreply —— 旧名型 noreply 改名后不再归属本人
  4) README 内链 + Release 说明里的旧用户名
  5) 校验新地址可访问
"""
import json
import os
import re
import subprocess
import sys

OLD = "vospc88-bot"
NEW = "waimaoya-cn"   # waimaoya 被 GitHub 命名空间占用（表单报 Username is not available），改用 -cn 后缀
UID = "275980984"                     # GitHub user id，改名不变
BASE = r"D:/外贸鸭/外贸鸭Skill/git"
PROFILE = os.path.join(BASE, "profile")
SKILL = os.path.join(BASE, "waimaoya-skill")
RELEASE_ID = 479104121
IDENT_NAME = "WaiMaoYa（外贸鸭）"


def run(cmd, cwd=None, inp=None):
    p = subprocess.run(cmd, cwd=cwd, input=inp, capture_output=True,
                       text=True, encoding="utf-8", errors="replace")
    return p.returncode, (p.stdout or "").strip(), (p.stderr or "").strip()


def token():
    rc, out, err = run(["git", "credential", "fill"], cwd=SKILL,
                       inp="protocol=https\nhost=github.com\n\n")
    for line in out.splitlines():
        if line.startswith("password="):
            return line[len("password="):].strip()
    sys.exit("✗ 读不到 GitHub 凭据")


def api(method, path, body=None):
    args = ["curl", "-s", "-X", method,
            "-H", f"Authorization: Bearer {token()}",
            "-H", "Accept: application/vnd.github+json",
            "-H", "Content-Type: application/json"]
    if body is not None:
        args += ["--data-binary", json.dumps(body, ensure_ascii=False)]
    args.append("https://api.github.com" + path)
    rc, out, err = run(args)
    try:
        return json.loads(out)
    except Exception:
        return {"_raw": out[:400], "_err": err}


def main():
    print("=" * 62)
    print(f" 改名收尾：{OLD} -> {NEW}")
    print("=" * 62)

    # 1) 硬门禁：账号名必须已经是新名
    me = api("GET", "/user")
    login = me.get("login")
    print(f"[1/6] 当前账号：{login}")
    if login != NEW:
        print()
        print(f"✗ 中止：账号名仍是 {login}。")
        print(f"   请先在 https://github.com/settings/admin 把用户名改为 {NEW}，")
        print("   改完再运行本脚本。本次未做任何写入。")
        return 1

    # 2) 主页仓库改名（必须与用户名一致）
    repo = api("GET", f"/repos/{NEW}/{OLD}")
    full = repo.get("full_name")
    if full == f"{NEW}/{OLD}":
        r = api("PATCH", f"/repos/{NEW}/{OLD}", {"name": NEW})
        if r.get("name") == NEW:
            print(f"[2/6] ✓ 主页仓库改名：{NEW}/{NEW}")
        else:
            print("[2/6] ✗ 改名失败：", json.dumps(r, ensure_ascii=False)[:300])
            return 1
    elif full == f"{NEW}/{NEW}":
        print(f"[2/6] · 已是 {NEW}/{NEW}，跳过")
    else:
        print("[2/6] ✗ 找不到主页仓库", full or json.dumps(repo, ensure_ascii=False)[:200])
        return 1

    # 3) remote + 提交身份
    for path, remote in ((PROFILE, f"https://github.com/{NEW}/{NEW}.git"),
                         (SKILL, f"https://github.com/{NEW}/waimaoya-skill.git")):
        run(["git", "remote", "set-url", "origin", remote], cwd=path)
        run(["git", "config", "user.email", f"{UID}+{NEW}@users.noreply.github.com"], cwd=path)
        run(["git", "config", "user.name", IDENT_NAME], cwd=path)
        print(f"[3/6] ✓ {os.path.basename(path)} -> {remote}")

    # 4) README 内链替换
    rp = os.path.join(PROFILE, "README.md")
    txt = open(rp, encoding="utf-8").read()
    n = txt.count(OLD)
    if n:
        open(rp, "w", encoding="utf-8").write(txt.replace(OLD, NEW))
    print(f"[4/6] ✓ README 替换 {n} 处旧用户名")

    # 5) 提交推送
    run(["git", "add", "-A"], cwd=PROFILE)
    rc, out, _ = run(["git", "status", "--porcelain"], cwd=PROFILE)
    if out:
        run(["git", "commit", "-m",
             f"chore: 账号改名为 {NEW}，同步仓库链接与提交身份"], cwd=PROFILE)
        rc, o, e = run(["git", "push", "origin", "main"], cwd=PROFILE)
        print("[5/6] 主页仓库推送：", "OK" if rc == 0 else "✗ " + (e or o)[:300])
    else:
        print("[5/6] 主页仓库无改动")

    # Release 说明里的旧链接
    rel = api("GET", f"/repos/{NEW}/waimaoya-skill/releases/{RELEASE_ID}")
    body = rel.get("body") or ""
    if OLD in body:
        r = api("PATCH", f"/repos/{NEW}/waimaoya-skill/releases/{RELEASE_ID}",
                {"body": body.replace(OLD, NEW)})
        print("      Release 说明同步：", "OK" if not r.get("message") else "✗ " + str(r.get("message")))

    # 6) 校验
    print("[6/6] 校验")
    for path in (f"/{NEW}", f"/{NEW}/{NEW}", f"/{NEW}/waimaoya-skill"):
        code = run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}",
                    "https://github.com" + path])[1]
        print(f"      github.com{path:<26} HTTP {code}")
    html = run(["curl", "-sL", f"https://github.com/{NEW}"])[1]
    has_profile = "外贸独立站与 AI 智能运营" in html
    print(f"      主页 README 渲染：{'✓ 在' if has_profile else '✗ 未出现（检查仓库名是否已改为 ' + NEW + '）'}")
    print()
    print(f"完成 → https://github.com/{NEW}")
    return 0 if has_profile else 1


if __name__ == "__main__":
    sys.exit(main())

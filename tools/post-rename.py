#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
GitHub 用户名 vospc88-bot -> waimaoya 改名后的收尾脚本（幂等）

前提：账号名已在网页 Settings -> Account -> Change username 改成 waimaoya。
      用户名变更不开放 REST API（PATCH /user 无 login 字段），必须网页操作。

本脚本负责改名后必须一起处理的连带项，否则个人主页 README 会消失：
  1) 校验当前登录账号确实是 waimaoya（否则直接中止，不做任何写入）
  2) 把主页仓库 vospc88-bot -> waimaoya（仓库名必须等于用户名，README 才渲染）
  3) 更新两个本地克隆的 remote 地址
  4) 把 README / Release 说明中的 vospc88-bot 全部替换为 waimaoya
  5) 提交推送并校验主页与仓库可访问
"""
import json
import os
import re
import subprocess
import sys

OLD = "vospc88-bot"
NEW = "waimaoya"
WS = r"D:/workbuddy/2026-12-12-10-35-44"
PROFILE = os.path.join(WS, "profile-repo")
SKILL = os.path.join(WS, "waimaoya-skill")
RELEASE_ID = 479104121
GIT = "git"


def run(cmd, cwd=None, inp=None):
    p = subprocess.run(cmd, cwd=cwd, input=inp, capture_output=True,
                       text=True, encoding="utf-8")
    return p.returncode, (p.stdout or "").strip(), (p.stderr or "").strip()


def token():
    rc, out, err = run([GIT, "credential", "fill"], cwd=SKILL,
                       inp="protocol=https\nhost=github.com\n\n")
    for line in out.splitlines():
        if line.startswith("password="):
            return line[len("password="):].strip()
    sys.exit("✗ 无法读取 GitHub 凭据：" + (err or out))


def api(method, path, body=None, base="https://api.github.com"):
    tok = token()
    args = ["curl", "-s", "-X", method,
            "-H", f"Authorization: Bearer {tok}",
            "-H", "Accept: application/vnd.github+json",
            "-H", "Content-Type: application/json",
            base + path]
    if body is not None:
        args += ["-d", json.dumps(body, ensure_ascii=False)]
    rc, out, err = run(args)
    try:
        return json.loads(out)
    except Exception:
        return {"_raw": out, "_err": err}


def main():
    print("=" * 60)
    print(" GitHub 用户名改名收尾：%s -> %s" % (OLD, NEW))
    print("=" * 60)

    # 0. 目标用户名必须已被当前账号占用，且不能还是旧的
    me = api("GET", "/user")
    login = me.get("login")
    print("[1/6] 当前登录账号：", login)
    if login != NEW:
        print()
        print("✗ 中止：账号名还不是 %s（当前 %s）。" % (NEW, login))
        print("   请先在 https://github.com/settings/admin 把用户名改成 %s，" % NEW)
        print("   改完再运行本脚本。未做任何写入。")
        return 1

    # 1. 主页仓库改名（仓库名必须等于用户名）
    repo = api("GET", f"/repos/{NEW}/{OLD}")
    if repo.get("full_name") == f"{NEW}/{OLD}":
        r = api("PATCH", f"/repos/{NEW}/{OLD}", {"name": NEW})
        if r.get("name") == NEW:
            print(f"[2/6] ✓ 主页仓库已改名：{r['full_name']}")
        else:
            print("[2/6] ✗ 仓库改名失败：", json.dumps(r, ensure_ascii=False)[:300])
            return 1
    elif repo.get("full_name") == f"{NEW}/{NEW}":
        print(f"[2/6] · 主页仓库已是 {NEW}/{NEW}，跳过")
    else:
        print("[2/6] ✗ 找不到主页仓库：", json.dumps(repo, ensure_ascii=False)[:200])
        return 1

    # 2. 更新本地 remote
    for path, remote in ((PROFILE, f"https://github.com/{NEW}/{NEW}.git"),
                         (SKILL, f"https://github.com/{NEW}/waimaoya-skill.git")):
        rc, out, err = run([GIT, "remote", "set-url", "origin", remote], cwd=path)
        print(f"[3/6] {'✓' if rc == 0 else '✗'} {os.path.basename(path)} -> {remote}"
              + ("" if rc == 0 else " " + err))

    # 3. README 内链替换
    rp = os.path.join(PROFILE, "README.md")
    txt = open(rp, encoding="utf-8").read()
    n = txt.count(OLD)
    if n:
        txt = txt.replace(OLD, NEW)
        open(rp, "w", encoding="utf-8").write(txt)
    print(f"[4/6] ✓ README 内链替换 {n} 处")

    # 4. 提交推送
    rc, out, err = run([GIT, "add", "-A"], cwd=PROFILE)
    rc, out, err = run([GIT, "commit", "-m", f"chore: 账号改名为 {NEW}，同步全部仓库链接"], cwd=PROFILE)
    print("[5/6] commit:", "OK" if rc == 0 else "无改动或失败 " + err[:200])
    rc, out, err = run([GIT, "push", "origin", "main"], cwd=PROFILE)
    print("      push:", "OK" if rc == 0 else "✗ " + (err or out)[:300])

    # 5. Release 说明内的旧链接
    rel = api("GET", f"/repos/{NEW}/waimaoya-skill/releases/{RELEASE_ID}")
    body = rel.get("body") or ""
    if OLD in body:
        r = api("PATCH", f"/repos/{NEW}/waimaoya-skill/releases/{RELEASE_ID}",
                {"body": body.replace(OLD, NEW)})
        print("[5/6] ✓ Release 说明链接已同步" if not r.get("message")
              else "      ✗ Release 更新失败：" + str(r.get("message")))

    # 6. 校验
    print("[6/6] 校验")
    prof = run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}",
                f"https://github.com/{NEW}"])[1]
    rep = run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}",
               f"https://github.com/{NEW}/{NEW}"])[1]
    skill = run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}",
                 f"https://github.com/{NEW}/waimaoya-skill"])[1]
    print(f"      github.com/{NEW}            HTTP {prof}")
    print(f"      github.com/{NEW}/{NEW}      HTTP {rep}")
    print(f"      github.com/{NEW}/waimaoya-skill  HTTP {skill}")
    print()
    print("完成。主页： https://github.com/%s" % NEW)
    print("别忘了：旧用户名 %s 已释放，建议尽快用小号占位防抢注。" % OLD)
    return 0


if __name__ == "__main__":
    sys.exit(main())

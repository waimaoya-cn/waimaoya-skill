# tools/ —— 发版与运维脚本（仓库内唯一真源）

本目录的文件**不参与发布包覆盖**：`release.py` 的 `PROTECTED` 里已含 `tools`，
所以每次发版既不会被包内同名文件覆盖，也不会因「包内已无此文件」而被删除。

## release.py / release.sh —— 发版

```bash
tools/release.sh 6.1.0 --dry-run    # 比对 + 前置自检，不写不推
tools/release.sh 6.1.0              # 真正发版
```

一条命令走完：前置自检 → 比对 → 覆盖 → 拟发布记录与正文 → 提交（含发布记录）→ 打 tag → 发 Release → 传附件 → 匿名下载比对 SHA256。

**自动登记（体积与哈希一律不手写）**：

- 提交前就把 `RELEASES.md` 的版本行写好（体积、SHA256 取自实际 zip，包名取自 `package.json`），随发版提交一起推送——tag 指向的提交里就带着自己那一行，事后不存在「表比 tag 新」的错位。
- Release 正文自动带 `## 校验` 段（附件名、字节数、SHA256、三平台自证命令、RELEASES.md 直链）；已有该小节则整段替换，不重复堆叠。
- 版本行按版本号幂等：同版本重复发版只更新不新增；`RELEASES.md` 在 `PROTECTED` 内，不会被「包内已无此文件」误删。
- 表格日期只到「日」，分钟级时间以 Release 页面为准。

**前置自检（`[PRE]`）任何一项不过即中止，且不写入任何文件**：

1. 工作区干净（不动遗留 WIP）
2. 本地 `HEAD` == `origin/main`（防 push 被拒或分叉）
3. `tag vX` 未在远端存在（防「提交成功但 tag 失败」的半成品提交）
4. Release `vX` 未存在
5. 包内 `package.json` / `SKILL.md metadata.version` == 目标版本（防拿错包）
6. 包内有 `SKILL.md` 与 `INSTALL.md`

环境变量：`WB_ROOT`（发版素材根，含 `原始skill包/`）、`WB_REPO`（仓库工作副本）、`WB_ZIPS`。
仓库地址从 `git remote` 实时解析，账号改名后无需修改本脚本。

## post-rename.py —— 账号改名收尾（已执行完毕，留档）

2026-12-12 `vospc88-bot` → `waimaoya-cn` 时跑的收尾脚本，完成 6 步：硬门禁校验账号名 →
主页仓库改名（仓库名 != 用户名时主页 README 静默不渲染）→ remote 与提交身份 → README/Release
旧链接替换 → 推送 → 校验主页 README 真渲染。

**保留原因**：它是这类操作的可复用模板（若将来再改名/迁组织，改 `OLD/NEW` 即可）。
未改名时运行会安全中止、零写入。

## 注意

- 改发版行为只改本目录的 `release.py`；`D:\外贸鸭\外贸鸭Skill\release.py` 与 `release.sh` 只是转发壳。
- 改完「发布记录 / 校验段」的拼装逻辑，先跑 `python tools/test_release_docs.py`（纯函数回归，不联网不写文件）。改动 `tools/**` 时 GitHub Actions 也会自动跑同一份（`.github/workflows/tools-test.yml`）。
- 本目录的改动要单独提交（`chore(tools): ...`），不要混在发布包导入的提交里，便于回溯。

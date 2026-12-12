# 发布记录

发布版以 **Git tag + Release 附件**为准，附件命名 `waimaoya_skill_vX.Y.Z.zip`。本文件登记每个发布包的体积与 SHA256，用于下载后自证「拿到的是官方原始包」。

## 一、发布版一览

| 版本 | 包名（目录名） | Release 附件 | 体积 | SHA256 | 发布日期 | 发布入口 |
| --- | --- | --- | ---: | --- | --- | --- |
| **6.0.0** | `waimaoya-site-manager-v6` | `waimaoya_skill_v6.zip` | 5,374,508 B | `b0c7a01fd39ef0587b7018f99b48cbfe090eb424087d3580456db4bb2d38f8f3` | 2026-12-12 | [v6.0.0](https://github.com/waimaoya-cn/waimaoya-skill/releases/tag/v6.0.0) |
| 5.0.0 | `waimaoya-site-manager-v5` | `waimaoya_skill_v5.zip` | 5,282,146 B | `c6dfe668df26003d500090659cda023fc2fdbb028892d51f19a260b819f41a7a` | — | **未发布**（仅历史归档，无 tag、无 Release） |

> 表中体积与 SHA256 由 `tools/release.py` 在发版时从实际文件计算并写入，**不要手改数值**；分钟级发布时间以各 Release 页面为准。`5.0.0` 行是人工登记的历史归档记录，脚本不会改动它。

现行版本：**6.0.0**。`main` 分支为源码主干。

## 二、校验方法

下载附件后在包所在目录执行，与上表 SHA256 逐字符比对：

```powershell
# Windows PowerShell
Get-FileHash .\waimaoya_skill_v6.zip -Algorithm SHA256
```

```bash
# macOS
shasum -a 256 waimaoya_skill_v6.zip

# Linux
sha256sum waimaoya_skill_v6.zip
```

一致即说明该包与发布时的字节完全相同，未在本地被二次打包或改动过。GitHub 侧记录的附件摘要同为 `sha256:b0c7a01f…d38f8f3`，可与 Release 页面交叉核对。

## 三、包与仓库的关系

- **附件内容 = 仓库源码主干的可分发部分**。`waimaoya_skill_v6.zip` 的 2185 个条目在 `main` 中全部存在，正文内容差异为 0；其中 366 个文件仅行尾不同（仓库 `.gitattributes` 强制 `eol=lf`，历史包为 CRLF），按 `CRLF→LF` 归一化后逐字节相等。
- 仓库另有 13 个文件不在附件内，属仓库配套件而非运行时内容：`LICENSE`、`README.md`、`RELEASES.md`、`.gitattributes`、`.gitignore`、`.github/ISSUE_TEMPLATE/*`（4 个）、`tools/*`（4 个，含发版工具真源 `release.py`）。
- 附件顶层直接是 `SKILL.md`、`INSTALL.md`、`docs/`、`scripts/` 等，**解压后不要再套一层目录**，目标目录名用 `waimaoya-site-manager-v6/`。
- `node_modules/` 不入包，需要 SVG/图标渲染能力时在包根执行 `npm ci --omit=dev`。

## 四、版本说明

- **6.0.0**：主包改名 `waimaoya-site-manager-v6`，入口去重；API 查询/校验/风险判断共用严格注册表；GEO 统一确认契约；离线 API 契约审计与 v6 行为回归。逐条变更见 Release 正文与 `changelog/v6-release.md`。
- **5.0.0**：仅作历史留存，仓库内没有对应 tag 与 Release，`waimaoya_skill_v5.zip` 不随仓库分发。**不要**把 v5 当作现行版本分发或安装；旧版与 v6 的目录名不同（`-v5` / `-v6`），同时存在会互相干扰。

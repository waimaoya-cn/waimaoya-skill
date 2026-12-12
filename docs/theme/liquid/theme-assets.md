# 模版 JS/CSS 公用包与二次开发重写

> WaiMaoYa 模版的 JS/CSS 分两层：**模版自有资源** 与 **公用包（base）**。二次开发时通过"同名文件重写"覆盖公用包，不直接改系统文件。

## 一、文件分层

| 层 | 路径（服务端） | 说明 |
|---|---|---|
| 模版自有 | `public/dist/front/static/{theme_identity}` | 当前模版的 JS/CSS（如 new_default_theme / new_default_theme_b2b），在线编辑器 assets 下可见 |
| 公用包 base | `public/dist/front/static/base` | 每个模版都用的基础 JS/CSS（含结账页基础 js），**在线编辑器看不到** |

- 模版 identity：`new_default_theme`（mirox B2C）/ `new_default_theme_b2b`（birox B2B）
- 前端 URL：`https://<domain>/dist/front/static/{identity}/xxx.js?v=<version>`

## 二、重写公用包文件（同名覆盖）

要覆盖 `base` 下的 `base.js`（或任意 base 文件）：

1. 在代码在线编辑器 **assets 文件夹新建同名文件** `base.js`（用 file-content-save，dir_name=assets）
2. 把 base 原文件内容复制进来保存（作为起点），再修改
3. 刷新缓存后生效，前端 URL 变为：`https://<domain>/media/theme_workdir/static/{shop_id}/{theme_id}/base.js?v=<version>`
4. **删除该文件即还原为系统文件**（删除后也要刷新缓存）

> ⚠️ 不要删除服务端目录 `public/media/theme_workdir`（重写文件的存储目录）。
> ⚠️ 模版之间隔离：改模版 A 不影响模版 B（每个模版独立）。

## 二点五、新建 assets 文件的加载行为（2026-08 用户确认）

- **新建后立即可用**，无需额外刷新，直接用：`{{ 'xxx.js' | asset_url | script_tag: defer: 'defer' }}`
- **会自动加版本号**（URL 带 `?v=<version>`，缓存更新友好）
- **不会被压缩**（原样输出）
- **没有文件大小限制**

## 三、新增自定义 JS/CSS（推荐做法）

- 🚨 **必须**用 `file-content-save` 创建 `assets/<name>.js` / `assets/<name>.css`（dir_name=assets）；**禁止**用 `addons-scripttag` 自定义代码插件（铁律 rules.md F.35——该插件是给第三方平台 JS 用的，不是模版装修用途）
- 在 section/layout 引入：`{{ '<name>.js' | asset_url | script_tag: defer: 'defer' }}` / `{{ '<name>.css' | asset_url | stylesheet_tag }}`
- 新建文件即被主题加载，无需改 theme.liquid；见 api/file-content-save.md

## 四、注意

- 保存后回读，由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key；页面凭证不绕过 CSS/JS 缓存，需核对资源版本变化，必要时按授权针对性刷新
- 重写系统文件后，系统升级不会自动合并你的修改——**需要自己比对升级内容**，因此"能不改系统文件就不改"
- 判断文件是否二次开发：develop_tree（一次 file-tree），见 lessons.md §7

# 模版二次开发（Theme Development）

> 与装修不同：二次开发**可以修改模版代码/结构**（Liquid/JSON/资源文件）。
> 入口分流：用户说"开发/改代码/新增卡片/改结构/加功能/自定义模版" → 本文件；"装修/美化/换主题" → `theme.md`。
> 🔗 **可从装修任务切入**：装修中发现需要结构调整时，按 `workflow.md`「开发子流程」进入本文件规则执行，完成后回装修主流程。开发中若只需改配置值/文案/图片，可复用 `theme.md §5` 工具（fill-text / 配色 / decorate-images）。
> 铁律：`rules.md`（尤其 G 安全规则）。工具：`tools.md`。Liquid：`liquid/`。问题速查：`common-issues.md`。
> 🧩 **新增装修卡片（section）开发规范** → [`component-development.md`](component-development.md)（schema/Liquid/CSS/多语言/blocks 遍历约定/常见错误，含装修管线接入）
> 🌐 **整站样式复刻（URL → 新模版）** → [`workflow-ree.md`](workflow-ree.md)（分析→分类评分→蓝图→生成→QA；仅限自有站点）
> Section 格式参考（各装修卡片的 JSON 值格式示例）：`code-examples/section-format-reference.md`。

## 开发流程（标准 9 步）

### 1. 需求理解
- 明确目标（改哪个文件/加什么卡片/什么效果）、约束（保持哪些功能）、验收标准
- 区分两种改动：**配置值改动**（改 templates/*.json、settings_data.json）与**代码改动**（改 section.liquid / layout / snippets / assets）

### 2. 环境扫描
```bash
node scripts/base/preflight-check.js          # 站点配置
node scripts/proxy/api-call.js GET /api/skill/theme/get-shop-theme-list   # 拿 theme_id + identity
```
- 确认 identity 以 `new_` 开头（B2C=new_default_theme / B2B=new_default_theme_b2b），否则不支持二次开发

### 2.5 渲染预览检查

通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

发布后的正式地址仍需缓存刷新和独立验收；CSS/JS 需要资源版本更新。

### 3. 快照备份（必做）
```bash
node scripts/theme/theme-snapshot.js <theme_id> --dev   # 只快照开发模块二次开发文件（推荐，快）
# 或只备份将修改的文件: --dir=<dir> --file=<file>；完整备份才用 --all
```
- 快照存 `temp/_theme_snapshots/<theme_id>/`；任何失败可 `--restore-all` / `--restore <dir>/<file>` 还原

### 4. 模板分析
```bash
node scripts/proxy/api-call.js GET "/api/skill/theme-liquid/get-file-tree?theme_id=<id>"   # 文件树
node scripts/theme/theme-status.js <theme_id>   # 二次开发文件总览（develop_tree，一次 API；判断"是否二次开发"以此为准）
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content --data body.json
# body.json: {"theme_id":"<id>","dir_name":"templates","file_name":"home.json"}
```
- 读入口 `layout/theme.liquid`（确定 header-group/footer-group 名称、`{% sections %}`/`{% render %}`/CSS/JS 引入）
  - 🚨 **确认目标引入未被 `{% comment %}` 包裹**：被注释的 render/script = 备注备份（停用），不会执行；搜索目标行前后最近的 comment/endcomment 边界判断
- 读目标 section 的 `{% schema %}` 了解可配置项（`liquid/schema/` 有全部类型参考）
- 读 `config/settings_schema.json`（配置结构定义）与 `settings_data.json`（当前值）

### 5. 组件分析（防止重复/误删）
- 用 `api/get-add-sections.md` 判断 section 可删性：**不在 `section_arr` 中的是页面专有卡片，不可删除**
- 修改前确认：目标组件是否被其他页面引用（`templates/*.json` 全局搜索 section type）
- 新增卡片前先搜索是否已有同类组件

### 6. 修改计划
- 列出：文件路径、改动点、影响范围（引用它的文件/页面）、回滚方案（快照位置）
- 改动面大时（>3 文件或含核心文件）先向用户展示计划，确认后执行

### 7. 小步修改 + 校验（核心）
每改一个文件完成闭环：
```bash
# 本地校验（保存前必做）
node scripts/theme/validate-file.js --file=temp/theme_work/home.json          # JSON + 结构检查
node scripts/theme/validate-file.js --file=temp/theme_work/section.liquid     # Liquid 标签/引号检查

# 保存
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/save-file-content --data body.json

# 回读验证（保存后必做）
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content --data body.json
```
- JSON 规则：改 `sections` 必须同步 `order`；`cardID` 必须等于 section key；删除 section 两处一起删
- Liquid 规则：`{% if %}`/`{% endif %}`、`{% for %}`/`{% endfor %}` 必须配对；字符串引号闭合；`{% schema %}` 内是合法 JSON

### 8. 验证与预览
- `verify-theme.js` 检查（如涉及装修数据）
- 每次访问前运行 `node scripts/theme/preview-url.js --path=/ --theme-id=<id>`，浏览器打开返回的地址并核对实际页面 `active` 与本次 key（CF 忽略 query 时停止验收），按 `workflow.md §5` 清单逐项检查（最多 5 轮修复）

### 9. 交付
- 输出变更清单（文件/改动/影响）+ 预览 URL；询问刷新缓存；**发布必须用户确认**

## 开发铁律（rules.md G 之外的重点）

1. **禁止删除核心文件**：`layout/theme.liquid`、页面专有卡片（`main-product`/`product-details-tabs`/`main-collection-page-header`/`main-collection-product-grid`）、`config/settings_schema.json`
2. **file-delete 语义**：对**新建**文件 = 删除；对**修改过的系统文件** = 还原为系统原始内容。执行前展示目标与影响，获确认后操作
3. **不覆盖用户自定义内容**：develop_tree 中的文件（用户已二次开发）修改前必须备份 + 说明；删除前必须确认
4. **Liquid 最小改动**：优先改配置值（JSON），确需改代码时只改目标行，不重构无关逻辑
5. **保存前校验、保存后回读**（validate-file.js + get-file-content）
6. **失败回滚**：任何一步失败 → `theme-snapshot --restore <dir>/<file>` 还原后重来
7. **🚨 创建 JS/CSS 一律用 `file-content-save` 创建 `assets/*.js|css`，禁止用 `addons-scripttag` 自定义代码插件**（铁律见 rules.md F.35）；引入用 `{{ 'xxx.js' | asset_url | script_tag }}` / `{{ 'xxx.css' | asset_url | stylesheet_tag }}`
8. **🚨🚨 开发/复刻任何自研 section（新卡片）前，必须先精读 [`liquid/check-mode.md`](liquid/check-mode.md)**——装修检查模式三件套（`data-section-id` + `{% sectionblock %}` + `data-key`）是后台装修联动的命门；漏读 = 后台点不到卡片/编辑文字不联动/内容消失（实测教训见 lessons.md §6.30、rules.md H.60-63）。
9. **🚨🚨 自研 section 禁止"初始隐藏 + 一次性 JS 初始化"动画类**（如 `bb-reveal`），装修后台 replaceWith 后内容永远隐藏；用系统 `f-scroll-trigger animate--` 或保持可见。

## 自定义 JS/CSS 注入（官方通道：assets 资源文件）

> ✅ **推荐通道（2026-08 确认）：用 `file-content-save` 创建 `assets/*.js` / `assets/*.css`，再在 section/layout 引入**——主题标准做法，稳定可靠。
> 🚨 **铁律（rules.md F.35）：主题 JS/CSS 必须用 `file-content-save` 创建 assets 文件，禁止用 `addons-scripttag` 自定义代码插件**（自定义代码插件是给**第三方平台 JS** 用的，如像素/统计/三方 SDK，不是模版装修用途）。
> ⚠️ 其他实测不可靠的通道：`snippets/custom-code-body.liquid`（预置 hook 不渲染）、custom-content `custom_css` 的 `</style>` 突破（会被选择器前缀过滤器改写）。详见 `lessons.md §6.9`。

```bash
# 1) 创建资源文件（api 文档: docs/theme/api/file-content-save.md）
#    dir_name=assets, file_name=bluetti-custom.js / bluetti-custom.css, file_content=代码
# 2) 在 section（或 layout）里引入：
```
```liquid
{{ "bluetti-custom.js" | asset_url | script_tag: defer: "defer" }}
{{ "bluetti-custom.css" | asset_url | stylesheet_tag }}
```

备用方案（不想新建文件时）：custom-content 的 `code` 里写 `<script>`，字符串全部用**反引号、零单双引号**（单引号/双引号会被转义成实体导致 SyntaxError）；属性选择器无引号 `[data-scroll=prev]`；换行用 `String.fromCharCode(10)`；先最小标记验证再放大段代码。

## 常见开发场景

| 场景 | 步骤要点 |
|------|---------|
| 新增 section 卡片 | 创建 `sections/xxx.liquid`（含 `{% schema %}`）→ 在目标页面 JSON 的 sections/order 注册 → 校验 |
| 修改 section 配置项 | 改 schema（settings 定义）+ 页面 JSON（settings 值），两处同步 |
| 新增 snippet | 创建 `snippets/xxx.liquid` → 在 section/layout 用 `{% render 'xxx' %}` 引入 |
| 改全局配置项 | `config/settings_schema.json`（定义）+ `settings_data.json`（默认值）同步 |
| 新增页面模板 | `templates/xxx.json` + 确认 `get-page-type-select` 支持该页面类型 |
| 新增 JS/CSS 资源 | `file-content-save` 创建 `assets/xxx.js|css` → section 内 `{{ "xxx.js" | asset_url | script_tag }}` / `{{ "xxx.css" | asset_url | stylesheet_tag }}` |
| 样式调整 | `assets/*.css` 或 section 内 `{% style %}`；引用 `css-guide.md`/`css-patterns.md` |

## 增量修改模式（v6.29：已有主题卡片开发/修改，轻量流程）

> 适用：用户对**已有主题**提出"改某张卡片/加个配置/优化某个组件"，**不是**新建模版。此时**不要**走新建模版的完整二段式确认（品牌/商品画像/Top5 模版）——改为轻量流程，避免拖慢工作流。

1. **确认目标主题**：`theme-status.js <theme_id>` + `theme/get-shop-theme-list` 确认目标主题（is_default 与 theme_id），读取 develop_tree；
2. **定位改动点**：读取目标 section/模板文件，明确"改哪张卡/加什么配置/改哪个 class/参考哪张图"（PC/移动端参考图分开看）；
3. **输出改动清单**（一次轻量确认）：文件、改动内容、影响范围、参考图；用户确认后执行（不需要品牌/画像/Top5）；
4. **执行**：沿用 get → 改 → save 原子操作（基于最新线上版本，禁止本地旧缓存）；保存后回读，再由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key；
5. **范围铁律**：用户点名"只改某个 class/区域"时只动指定范围，不顺手改其他；合并卡片以用户指定基准为准。

> 开发前先读 [`section-dev-conventions.md`](section-dev-conventions.md)（data-key / B2B 728 / swiper / 无图不渲染 / 默认值约定）与 [`common-issues.md`](common-issues.md) §6.5-6.12（编辑器 JS / f-bg-lazy / MutationObserver / dialog-video / Swiper 宽度 / 66vw / 缓存 / 主题副本）。

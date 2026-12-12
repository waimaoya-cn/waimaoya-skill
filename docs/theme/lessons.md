# 模版装修实战经验与教训（Lessons Learned）

> 历史案例只保留通用技术教训；案例中的品牌、ID、颜色、固定像素和轮次不是当前任务的默认配置。实际执行优先读取 `workflow.md`、`workflow-img.md` 和 `rules.md`，不得复用历史站点数据。
> **目标：快速高效做出美观、符合要求的跨境独立站商城模版。**
> 装修前先读本节，避免重复踩坑；与 `rules.md` / `workflow-img.md` 配合使用。
> 💡 **现象→答案速查：`common-issues.md`**（按问题类别组织的经验库）；铁律：`rules.md`；轮次细节：本节 §6。


## 1. 脚本/工具 Bug（已修复，防止复发）

| Bug | 根因 | 修复 |
|-----|------|------|
| `fill-data-selects.js` 显式 `--collection-id=77` 却填了 403 | 用 POST 查专辑列表只返回默认 20 条（pageSize 不生效），77 不在列表中 → 静默回退最高 ID | 改 GET 分页拉全量 + 显式 ID 优先 + 找不到即报错退出（禁止静默回退） |
| `translate-text.js --apply` 报 "results is not defined" | `applyTranslations()` 内引用了未定义的 `results`（应为参数 `translations`） | 修复变量名 |
| `decorate-images.js` 本地图匹配允许放大（旧实现 v4.3） | 曾允许 ≤1.5x 放大补足，与"宽高不足就不用"矛盾 | v4.4 改为 **cover 等比适配且禁止放大**：目标任一维度大于原图 → 不可用；只允许等比缩小后裁剪 |
| `decorate-images.js` 同类型多 section 图片互相覆盖 | AI 任务 outFile 命名 `${type}__${block}__${field}` **不含 section key**，两个 custom-content 的同名字段生成相同文件 | outFile 增加 `safeKey`（section key）；移动端裁切文件同理 |
| 商品主图更新不生效（多规格商品） | update 时缺 `options` 数组、variants 未同步 `image` → 服务端报 "product options is empty" 或静默不更新 | 多规格商品（type=2）update 必须带完整 `options` + `variants[].image` |
| footer 菜单四栏内容重复/为空 | 4 个菜单块全绑定同一菜单 id=2；改绑其他菜单后 `section_item_data` 填数组反而渲染空 | footer 菜单用服务端按 `section_item_param.id` 拉取，`section_item_data` 保持 `""`；只有系统菜单（id=2 等）能渲染 |
| 装修后无视觉审查 | 只做 verify-theme.js（HTML 文本层）+ 无 宿主 AI 视觉 截图审查 | 新增 rules.md §32：装修后必须 Chrome 截图 + 宿主 AI 视觉 视觉审查（5 轮上限） |
| `check-product-images.js` 直接崩溃 | 用了 `fs.existsSync` 却没 `require('fs')` | 补 require；该脚本是专辑主图检查的必用工具，崩溃会中断验收 |
| 旧图片理解工具依赖其他 Skill 导致失败 | 解释器/输出目录/同名文件互相耦合 | v5 改为宿主任务清单和哈希绑定结果，不依赖其他 Skill |
| `decorate-images --image-map` 全部"未找到匹配任务" | 换图时 PC 字段仍是内部 URL（isReplaceableImage 只认空/外链），扫描不到就不进 taskLookup | 换图前必须把目标字段 src 重置为 `""`（移动端字段也留空，Step 5c 自动裁切）；再跑 image-map |

## 2. 视觉质量检查清单（宿主 AI 视觉 审查必查项）

### 2.1 文字可读性（最常见问题）
- 🚨 **卡片/横幅文字颜色**：按真实背景对比度选择深色或浅色，不强制白色；背景亮的图需加**渐变遮罩**（`f-image-card__content` 加 `linear-gradient(to top, rgba(0,0,0,...))`）。
- 🚨 **slider 副标题**：与主标题内容**不能重复**（如 subheading 和 description 都是同一句）；小字要加 `text-shadow`；横幅亮区需左侧深色渐变 scrim。
- 🚨 **标题颜色必须按背景适配**（深色底→白字，浅色底→深字）：
  - 深色底 section（`f-color-default`）标题用白字；
  - **浅色底 section（如 `f-color-scheme-7967ade5`）标题必须深色**（如 `#16212D`）——⚠️ 教训：曾对全局 `f-section__heading` 强制 `color:#FFF !important`，导致浅色背景的 image-with-text 标题白字看不清；且 image-with-text 标题类实际是 `f-content-box__heading`（不是 `f-section__heading`），模板默认 h3 白色会覆盖 scheme 颜色，需显式覆盖。
  - 修复前必须**逐个检查每个 section 的背景 scheme + 标题渲染类名**，禁止全局一刀切。
- 图标：icon-box 用深色产品图当图标 → 压深底看不见。应生成**透明底彩色线条图标**（iconify，色 `#FF7A00` 等主题色），`image_max_width` 调到 80-90px。
- 🚨 **图片上文字颜色必须与图片颜色差异大**（对比度铁律）：文字颜色与图片背景相近=看不清。做法：① 文字用 `white` + 深色渐变遮罩/scrim + `text-shadow`；② 亮色图片区域不放文字或加深遮罩；③ 每张图配文字后必须用 宿主 AI 视觉 截图复查对比度。
- 🚨 **slider 指示点颜色按图片明暗**：图片多为深色时指示点必须**纯白**（`background:#FFF`，可加橙色 active）；半透明白（如 0.5 alpha）在深色图上几乎不可见。

### 2.2 图片内容与品牌一致性
- 🚨 **商品图必须与商品匹配**：专辑历史数据可能有错图（实测 B230/RV CABLE/AC200MAX 主图竟是摄像机）。装修前用 宿主 AI 视觉 抽查专辑商品主图，错图直接替换。
- 🚨 **商品主图 404 检查**：旧图 URL 可能失效（前端显示空白块）。装修后用 `node scripts/theme/check-product-images.js <collection_id> [--vision]` 一键验证（URL 有效性 + 宿主 AI 视觉 错图抽查）。
- 本地图内容审查：尺寸合适 ≠ 内容相关（实测礼盒促销图/日出风景/铅笔图纸被匹配到"户外电源"卡片）。用 `describe-local-images.js`（宿主 AI 视觉）生成描述后人工排除。
- 品牌素材：图片上的他牌 logo（如 BLUETTI）与站点品牌（WAI_MAO_YA）不一致时，优先选无明显 logo 的图；素材限制要提前告知用户。
- 商品图风格统一：白底图与深色渲染图混排突兀，选图时注意底色调一致。

### 2.3 布局与间距
- 截图黑边假象：Chrome `--screenshot` 固定 window-size 高度若超过页面实际高度，底部出现"整屏黑色空白"——**不是页面问题**，用默认窗口截图或滚动分区截图再判断。
- footer 四栏内容重复（模板数据限制）在测试站常见；真实店铺应配置不同菜单。
- 两个 featured-collection 用同一专辑 → 首屏商品重复感强；可调 `product_to_show`/`items_per_row` 或分专辑。
- 分区截图（首屏 1600×1400）比超长截图更能让 宿主 AI 视觉 看清细节。
- 🚨 **相邻 section 背景色不同时必须调整间距**：深色（default）→ 浅色（scheme）→ 深色交替时，每个 section 的 `padding_top/padding_bottom` 要协调（浅色区上下留白 100px，深色区衔接处留白一致），避免背景色生硬切换、底部贴边。**逐 section 检查相邻背景色，交替处必须验证间距**。
- 🚨 **图片卡源图比例 >~1.7 会导致高度塌陷**：`cropAndCompress` 对过宽的源图（如 1200×600）会跳过方形裁剪，保存的 ratio 变成 2，`--aspect-ratio:2` 让该卡高度只有别卡一半、破坏网格。图片卡选源图 ratio ≤1.4（近方形），否则换图。
- 🚨 **截图动画帧假象（slider 自动轮播）**：`--virtual-time-budget=20000` 正好落在 5s 轮播的切换帧 → 文字半透明"变灰"、位移"截断"，全是假象。规避：用 22500/27500 避开切换；判定以 CDP 实测为准（`document.body.scrollWidth === innerWidth` + `getComputedStyle` 的 color/opacity）。
- 🚨 **custom-code 的 CSS 覆盖必须 `!important`**：custom-code section 的 `custom_css` 全局注入但加载顺序先于主题 CSS（如 slideshow.css 后加载的 `width:max-content` 会盖掉自定义 `width:100%`）。仅在实测层叠需要时使用限定作用域的 `!important`，避免污染其他页面。
- **SSW 悬浮收藏件真实类名**：`.common-fave-caption-fixed`（不是猜的 `ssw-fave-app-badge`）；≤1024px 隐藏需要 `body` 前缀 + `!important` 才压得过插件样式；`Recently Viewed` 是 `.f-prodviewed-wrapper`。

## 3. 快速高效装修工作流（目标导向）

```
确认（产品画像+模版+模式）
  → 创建模版+应用 sample
  → 配色（18字段，三区节奏）
  → 文案 fill-text（逐子卡片）
  → 专辑准备（商品≥10 有主图，抽查错图/404）
  → 图片：宿主 AI 视觉 描述本地图 → 排除不相关 → decorate-images（cover 适配+全局分配）
  → 数据选择器 fill-data-selects（显式专辑 id）
  → 翻译（可选）
  → 🚨 视觉审查循环：Chrome 截图 → 宿主 AI 视觉 审查 → 修复 → 复查（5 轮）
  → 交付预览 + 问刷新缓存/发布
```

### 视觉审查提示词模板（宿主 AI 视觉）
```
电商独立站首页截图，从视觉设计角度审查：
1) 顶部导航/logo/搜索框/图标对齐；
2) slider 横幅与文字对比度（是否有重复文案、压亮区）；
3) 各板块间距是否均匀舒服；
4) 字体/配色是否协调；
5) 图片内容是否与商品主题匹配、是否有错图/白底突兀/空白；
6) 还有哪些明显不协调处。逐条列出问题与位置。
```

## 4. 验收标准（任何模式）

1. verify-theme.js 全绿（文案/图片/数据选择器）
2. 宿主 AI 视觉 视觉审查通过：布局对齐、文字可读、间距均匀、配色协调、无错图/空白/品牌混用
3. 商品/专辑可正常展示（非空、有主图、URL 有效）
4. 多语言（如启用）翻译完整、无占位符
5. 🚨 **三端验收通过**：PC(1600×1400) / 平板(820×1180) / 手机(390×844) 三端截图 + 宿主 AI 视觉 审查通过（手机移动图生效、无横向滚动/溢出、文字不截断）——只查 PC 不算完成
6. **"视觉好看"是最终验收标准**——不是脚本通过就交付

> 📌 **首次装修即达高质量**：先按 `visual-quality.md` 定基线（图文配色/字号/间距节奏），执行时逐项落实，最后三端验收。不要等用户指出才修。

## 5. Windows 执行环境坑（PowerShell / Chrome / 编码）

> 这些坑在 1076 装修中反复踩，几乎每个任务都会遇到。**写脚本前先看本节**。

### 5.1 PowerShell 输出重定向 = UTF-16（node 解析必崩）
- ⚠️ PowerShell 5.1 的 `cmd > file.json` 可能生成 **UTF-16 LE** 文件（带 BOM 与空字符），Node 按 UTF-8 读取后会直接报 JSON 解析错误。
- ✅ 正确做法：**node 内 `fs.writeFileSync(file, JSON.stringify(data), 'utf8')` 写文件**，或 `execSync` 捕获 stdout 后在 node 内解析；**禁止用 PowerShell `>` 重定向**。
- 中文/含 `\` 的路径同理：PowerShell 转义层会把 `\`、`"`、`||` 拆坏，内联 `node -e "..."` 极易失败。

### 5.2 含复杂逻辑的命令一律用脚本文件
- ⚠️ 内联 `node -e "正则/引号/||"` 在 PowerShell 下反复报 `ParserError`（`||` 被当管道、`"` 转义错乱、正则 `\"` 变 `"`）。
- ✅ 正确做法：**`apply_patch` 在运行时外部 temp 写临时脚本**（UTF-8 承载中文/正则），再将实际完整路径传给 node 执行——一次写对，可复用、可重跑。
- 含中文的代码/数据一律文件承载（rules.md §44），禁止 heredoc/echo 管道。

### 5.3 Chrome headless 截图细节
- ⚠️ **Chrome 进程残留**：使用独立临时 profile；仅按本次创建的 PID 关闭自己的进程并清理自己的 profile，不批量结束用户浏览器。
- ⚠️ **`--screenshot` 只截视口高度**（不是全页）：`--window-size=1600,1400` 截 1400 高；要全页需滚动/分区截图。固定 window-size 高度**超过页面实际高度会出黑边假象**（不是页面问题）。
- ⚠️ **动画帧假象**：Swiper fade/淡入动画进行中截图 → 文字半透明/不可见/深色空块，**误判为对比度问题**。确认方法：对比无动画区块是否正常；用 `--virtual-time-budget=15000-25000` + 等待 4-6s 再截。
- ✅ **每次截图/预览均重新生成签名地址**：由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key；CF 忽略 query 时不能通过，三端各自使用新地址。

### 5.4 CSS 类名必须验证（凭记忆写选择器 = 不生效）
- ⚠️ 装修时凭经验写 CSS 选择器，但**实际渲染类名与预期不同**（本模版实测）：
  | 我以为的类名 | 实际渲染类名 | 后果 |
  |-------------|-------------|------|
  | `.f-slide__content-wrap` | `.f-slide__content` | 遮罩/文字修复全部无效 |
  | `.swiper-pagination-bullet` | `.f-dot` / `.f-dot--active` | 指示点改色无效 |
  | `f-section__heading`（image-with-text） | `f-content-box__heading` | 标题改色无效 |
- ✅ 正确做法：**加 CSS 前先 `--dump-dom` 抓页面，搜索目标元素确认真实类名**（`html.indexOf('期望类名')`），再写选择器。
- 验证：CSS 注入后重新抓 DOM 确认规则存在（`html.includes('我的规则')`），再截图看效果。

### 5.5 生成含中文的数据/文档必须 UTF-8 文件承载（v6.45 mirox 案例）

- **现象**：`docs/theme/sections/mirox.md` 5,683 个 `?`、`mirox-sections.json` 378 个 `?`（68 卡中 3 卡全字段损坏）。
- **根因**：生成时中文经 PowerShell 5.1 管道（`$OutputEncoding=us-ascii`）传给 node，每个非 ASCII 字符变 `?`，UTF-8 落盘后不可逆（rules #44）。
- **修复**：json 3 卡按干净 schema 中文名 + 幸存英文片段 + 其余 65 卡行文重建，json `?` 清零；新增 `scripts/theme/gen-mirox-catalog.js` 从 json 重生成 md（68 卡/14 分类/680 字段，`?`=0），生成器一律 `fs.writeFileSync(..., 'utf8')`。
- **预防**：生成含中文的知识库/目录（json/md）必须 UTF-8 文件承载；生成后校验 `?`/U+FFFD 计数趋近 0（仅允许 URL 查询串等合法 `?`）。

## 6. 装修执行细节（第一次就做好）

### 6.1 文案填充后必须检查语义
- 💡 **多语言不自动翻译**：只填当前店铺默认语言（由店铺数据决定，不默认英文）时，未翻译语言回退显示英文（`| language` 回退 `text`）；用户启用了多语言但没让翻译 → 不翻译；用户明确要求翻译才走 `translate-text.js`（见 theme.md §5.11）。
- ⚠️ `fill-text.js` 的 universalSweep 会把 custom-content 卡片标题兜底填成**分类名**（实测"Cook Anywhere"卡片被填成 "Car & RV Power" 等分类名），不吸引人。
- ✅ 填充后**人工检查每个卡片标题语义**，用 theme-edit 改成有吸引力的营销文案（贴合商品卖点）。

### 6.2 主动按视觉规范做（不是等审查后修）
- 用户反馈的"一眼可见"问题（文字压图、标题看不清、背景色交替间距、指示点颜色、三端适配）都应在**装修时就按 `visual-quality.md` 规范做**，而不是完成后等审查/等用户指出。
- 每个 section 落笔前自问：背景是什么 scheme？标题文字什么颜色？对比度够吗？与相邻 section 背景色是否协调？

### 6.3 修复后必须复查（防止"修 A 坏 B"）
- ⚠️ 教训：为修"标题对比度"给全局标题强制白色 → 浅色区标题反而看不清（新 bug）。
- ✅ 每轮修改后**重新截图 + 宿主 AI 视觉 复查**（不只是看自己改的地方，要看相邻区域），确认没有引入新问题。

### 6.4 商品图数据在装修前就要抽查
- 专辑历史商品主图可能错图（摄像机）或 404（旧 URL）——**装修前** `check-product-images.js <id> --vision`，不要等首页截图暴露。

### 6.5 间距验证用数值断言，禁止截图+宿主 AI 视觉（效率铁律）
- 🚨 **背景色交替间距是确定性数值，不需要视觉模型**：直接读 home.json 的 `padding_top/padding_bottom` + 跑 `node scripts/theme/theme-spacing-check.js <theme_id>`（相邻背景不同时两侧各 ≥40px、建议 50px，衔接 ≥80px），通过仅代表间距数值项合格，仍需三端视觉与交互验收。
- 截图 + 宿主 AI 视觉 审查间距成本高（Chrome 加载 10-15s + 宿主 AI 视觉 60-110s/张）且**判断不可靠**（实测 宿主 AI 视觉 数错卡片序号、误判背景色、把 padding 值说成"间距过大"）。
- 需要浏览器实测时用 **CDP 一次性几何测量**（`getBoundingClientRect` 批量输出各 section top/bottom + 计算相邻间隙，5 秒完成），不要逐张截图。
- 截图 + 宿主 AI 视觉 只留给真正需要视觉判断的场景：文字对比度、图片内容匹配、错位/空白、品牌 logo——且一次覆盖三端，不逐轮迭代。

## 6.6 并行复刻实战经验（2026-08 BLUETTI 1:1）

- 🚨 **custom-content 的 `card_custom_css` 会给选择器加 `.section_id_` 前缀**：`@media` 规则必须放在外层/全局，否则被前缀化后不生效（实测 footer CSS 规则被截断）。
- 🚨 **waimaoya footer 桌面端 `.f-footer--accordion` 默认 `flex-wrap: nowrap`**：block 多时挤单行溢出，需 custom_css 强制 `flex-wrap: wrap` + 固定列宽（如 16.66%）。
- 🚨 **历史普通预览的 header/footer 旧缓存问题**：如今保存回读后使用签名预览，绕过本次整页与区块渲染缓存；无需为每次装修预览刷新全店。发布后的正式页面仍按授权刷新并独立复验。
- 🚨 **testimonials swiper 会横向溢出**（约 1533px）：该 section 的 custom_css 不渲染，需追加到全局 base.css（用 `bb-fix` 等标记），bodyScrollWidth 才能恢复正常。
- 并行子任务规范：只产文件不碰线上、进度文件、超时阈值、部分产出合并——见 `parallel-dev.md`。


## 6.7 BLUETTI 1:1 复刻实战经验（2026-08-10，模版 1081）

- 🚨 **并行开发必须锁定文件归属权**：多个 agent 同时保存 templates/home.json 会互相覆盖（A 保存 200 成功，B 的旧版保存把 A 的修改冲掉）。规范：每文件唯一编辑者；保存前重读最新、保存后回读验证；home.json 由主代理统一整合，子代理只产补丁 JSON。
- 图片绝对 URL 必须依据当前店铺 `base/get-site-base-url` 返回的 `attachment_url` 与当前图片 src 组合，并实际验证；不得复制历史店铺 CDN、目录或 ID。
- 🚨 **header 菜单 CSS 选择器**：`.f-header__desktop .f-header__main-menu a` / `nav.f-header__nav a` 不匹配实际菜单（16px 字体没被压缩 → 7 项导航换行）。实际结构是 `.f-header__center > .f-header__menu > ul.f-menu > li`，正确选择器 `.f-header__desktop .f-header__center .f-menu__link`。
- ✅ **移动端 swiper 不初始化是正常现象（2026-08 用户确认）**：多数卡片是 **PC 轮播、移动端网格展示**，移动端不支持轮播；是否初始化还取决于装修配置是否启用轮播（未启用也不会初始化）。**不要用 JS/CSS 强制初始化移动端轮播**；首屏文字异常先查装修配置与渲染，而不是强制轮播。
- **保存 API 返回 200 但线上未变**：若发生，用"写标记→回读验证"最小测试确认；线上状态以 API 回读为准，不以保存返回值判断。
- **原站 hero 多图轮播提取**：用 `/<swiper-slide/` 正则从 dump-dom 切分 slide，各 slide 取 h1/h2 标题 + 图片 URL + 按钮 href/文案；PC/MO 各一张图。
- **数据条等分布局**：`justify-content:space-between` 在数字宽度不同时间距不均，用 `flex:1; justify-content:center` 等分。
- **宿主 AI 视觉 视觉审查的局限**：并行多图常只识别 1 张；headless 截图 lazy 图片不加载（gallery 等需强制 decode 验证或滚动后截图）；轮播截图要间隔 5-6s 拍两张确认切换。

## 6.8 BLUETTI 1081 第二轮复盘：六类复刻失真（2026-08-10 用户截图验收）

> 现象：用户逐图指出 6 个问题（Most Popular 内容不像 / 场景区图片错位网格乱 / Awards 缺失 / 多出 "Hear from the Pro" / 文字与背景同色 / 动效全无）。逐条根因与防复发规则：

1. **"Hear from the Pro" 并不是原站没有**——原站首页确实有（6 卡用户故事轮播：大图+渐变遮罩+白字+分类标签+箭头），复刻用了 testimonials（小缩略图+浅灰字+星级）导致视觉完全不像，用户误判为"多出来的模块"。
   - 防复发：蓝图按**原站 DOM/截图逐区块核对**（有就是有），用 dom.html 全文检索区块标题；映射时对比视觉，不像就 __new__，禁止"功能近似"直接套。
2. **Most Popular 缺失营销层**：原站=Tab 胶囊 + 3 卡（暖橙渐变、$100 OFF 徽章、卖点、参数行、划线价、Learn more + Buy）；复刻=featured-collection 默认商品卡 4 张。
   - 防复发：fidelity 门禁 + pattern-library §7；商品卡要"装饰层"（渐变/徽章/CTA）时走 custom-content/__new__。
3. **场景区图片错位**：RVing 卡用了 Home Backup 图、Outdoor 用了 RVing 图、Power Goes Off 用了 Outdoor 图、Catch More Sun 重复 Outdoor 图，网格 2+3 非对称也做不成。
   - 防复发：content_map 每个 image 字段必须带 `from`（源站选择器+序号），禁止按图片清单顺序猜；生成后逐卡对照 img.src；网格结构不匹配用 __new__，不用 collection-list 硬撑。
4. **Awards 区块渲染异常被当成缺失**：蓝图有、home.json 也有（image-with-text color_scheme=dark），但渲染成浅灰底白字。
   - 防复发：QA 不只查"区块存在"，还要逐区块截图确认**视觉呈现**；dark scheme 必须 CDP 取 computed background 验证。
5. **对比度靠 宿主 AI 视觉 不可靠**：浅灰字压浅灰底、白字压浅灰底，宿主 AI 视觉 有时判不清。
   - 防复发：对比度一律 CDP 数值断言（WCAG ≥4.5:1），宿主 AI 视觉 只做参考。
6. **动效零验收**：原站 header 向上滚动收起、轮播可拖动、滚动浮现等全部没做，因为 QA 只有静态截图 + gap-checklist 把动效归入"系统限制"。
   - 防复发：动效是必做项（waimaoya swiper/f-scroll-trigger/header 配置均可实现）；蓝图 interaction 清单 + ree-interaction.js CDP 断言；gap-checklist D 类不再含动效。

**验收方法论变更（重点）**：
- 固定 y=0/1400/3000/4600/6200 截图会漏中后部区块（BLUETTI 总高 >5000px，场景区/Awards 在 3000px 之下）→ 先 CDP 量总高，**按区块**截原站/复刻对照。
- 逐区块验收：每个 section 独立比对（布局/装饰/图片内容/对比度/动效），不许"整体差不多"。
- 动效验收脚本：`scripts/theme/ree-interaction.js`（header 收起、轮播拖动/自动、scroll-reveal、hover、对比度）。

## 6.9 BLUETTI 1081 第三轮复盘：JS 注入通道 / 上传删除 / QA 校准（2026-08-10）

### 1) 主题自定义 JS 注入通道实测（最重要，开发前先看）

| 通道 | 结果 | 说明 |
|---|---|---|
| `snippets/custom-code-body.liquid`（theme.liquid 里的 render） | ❌ 不渲染 | **真相（2026-08 用户确认）：该 `{% render %}` 被 `{% comment %}...{% endcomment %}` 注释包裹，属主题作者的"备注备份"（注释里写 `### 先注释掉`），根本没被调用** |
| `addons-scripttag`（自定义代码插件 → shop.custom_script） | 🚨 **禁止用于主题 JS（铁律 rules.md F.35）** | 主题 JS/CSS 一律 `file-content-save` 创建 `assets/*.js|css`；自定义代码插件只用于添加**第三方平台 JS 代码**（像素/统计/三方 SDK），不是模版装修用途。注：实测失败是内容带字面 `<\/script>（反斜杠）导致 JS 报错（非通道机制问题） |
| custom-content `code` 里写 `<script>` | ✅ 可执行（备用） | 但 单引号→`&#39;`、双引号→`&quot;`（script 标签内实体不解码 → SyntaxError）；`<` `>` `&` `{` `}` 反引号均存活 |
| custom-content `settings.custom_css` 里 `</style><script>` 突破 | ❌ 会被改写 | custom_css 经过选择器前缀过滤器（`.section_id_`），JS 的大括号块被当 CSS 规则改写 |

✅ **官方推荐通道（2026-08 用户确认）：`file-content-save` 创建 `assets/*.js` / `assets/*.css`，再在 section/layout 引入（新建后立即可用、自动加版本号、不压缩、无大小限制）**——`{{ "xxx.js" | asset_url | script_tag: defer: "defer" }}` / `{{ "xxx.css" | asset_url | stylesheet_tag }}`（用法见 liquid/basics.md）。创建新文件即被主题加载，无需改 theme.liquid；新文件在 develop_tree 中可见、is_system=false。

✅ **备用注入配方（不想新建文件时，custom-content code 的 `<script>`）**：
- 所有字符串用**反引号**，禁止 `'`/`"`（会被转义成实体）；
- 属性选择器无引号：`[data-scroll=prev]`；
- 换行拼接用 `String.fromCharCode(10)`，不要写 `'\n'`——Node 模板字面量会把 `\n` 变真实换行，经 JSON 双程转义后还可能变 `\\n`（join 结果变成字面量反斜杠）;
- 先放最小标记脚本（如 `window.__bbOk=1`）验证执行，再放大段代码。

### 2) 上传/删除类 API 教训

- 🚨 `base-image/upload`：`image_name` **必须带扩展名**（`.jpg/.png/.webp`），否则全部失败（报错只提示 `fileExtensionTypes array`）。
- 🚨 **URL 图片上传必须走方式二（`img_url` 直传）**：禁止先下载到本地再 base64 上传（非常慢）；方式二由服务器下载并存储。本地文件才用方式一（`image_base64encode`+`image_name`）。统一调用 `scripts/base/upload-image.js`。
- 🚨 删除类接口（如 `addons-scripttag/delete`）：**必须先把 list 结果落盘备份、逐条确认归属**，再只删自己新建的 id；无差别传整个 ids 列表会误删历史条目，且是硬删除无回收站。
- save=200 ≠ 生效：snippet/scripttag/custom_css 都出现过"保存成功但线上未变/内容被改写"，一律回读验证 + 最小标记测试。

### 3) QA 工具（ree-interaction.js）校准教训——工具也要在真实站上验

- header 收起检测：① 依据**官方机制**（header.js handleSticky → `scroll-up`/`scroll-down` class + `sticky_header` 配置），检测 class 变化或高度/transform 变化；② atTop/afterScrollDown/afterScrollUp 三次测量必须用**同一个元素**（`.f-header`），不能 `querySelector('header')` 混用（会选中空元素 height=0 → restored 误报 false）。
- fade 轮播自动播放：transform 不变，改比较 `.swiper-slide-active` 的 index（activeIndex0 → activeIndex1）。
- 不可见内容扫描：排除轮播非活动 slide（`closest('.swiper-slide')` 且非 active）与 notification/toast/popup 隐藏态。
- 横向溢出：body.scrollWidth 会把内部横向滚动容器（carousel track）算进去，先看能否产生 scrollLeft。

### 4) 流程优化（下次开发省时间）

> 🚨 **保存 script 内容时 `</script>` 不能带字面反斜杠**：在 Node/PowerShell 构造字符串时为防 HTML 提前闭合写 `</script>`，若被原样落库，页面里就是非法 JS。正确做法：最终存储内容必须是标准 `</script>`；构造时用拼接（如 `'</' + 'script>'`）或确认转义只发生在字符串层；**保存后回读验证内容**。

0. 🚨 **检查 theme.liquid 的钩子/引入时，必须确认目标行不在 `{% comment %}...{% endcomment %}` 内**——被注释的代码不执行，常是"备注备份"（如 `### 先注释掉`）。不能因为"文件里出现了 render/script 标签"就以为启用了。快速验证：搜索目标行前后最近的 `{% comment %}` / `{% endcomment %}` 边界，或用最小标记测试确认。

1. 任何注入机制先做 2 分钟最小标记验证，再上大内容；
2. 大段代码部署前先在本地 `node --check` 过一遍（模板字面量嵌套转义是重灾区）；
3. 删除/覆盖前先落盘备份（list/快照）；
4. 每轮改完：保存 → 回读 → 生成新签名地址 → 实际 Chrome 核对 active 与本次 key；
5. 视觉修复用数值断言优先（间距/对比度/溢出），截图+宿主 AI 视觉 只留给真正需要视觉判断的项。

## 6.10 页面缓存机制实测（page_full_cache / page_sections_cache，2026-08-10）

> 🚨 **"保存成功但线上未变/旧版"的第一嫌疑是页面缓存，不是保存失败。**

### API（仅用于用户明确要求管理缓存，不作为装修预览步骤）
- 查询：`GET /api/skill/system-setting/cache-get`（无参数）
- 保存：`POST /api/skill/system-setting/cache-set`（**全量保存**：先 get 原值 → 改目标字段 → 全部字段一并提交）
- 刷新：`POST /api/skill/base/reflush-shop-cache`（整店缓存 + Cloudflare）

### Cloudflare 预览缓存（截图/验证必看）
- 🚨 **预览/截图统一签名地址**：由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key。随机 key 依赖 CDN 保留 query，不能保证任意 CF 规则下都绕过。
- 适用：当前店铺新架构模版的效果检查、DOM、截图和 CDP；源站采集、静态资源检查及正式发布 URL 不附加店铺凭证。Lighthouse 测正式页面，不能作为草稿预览通过的证据；
- 预览仅绕过两个模版渲染缓存，不自动 cache-set 或全店 reflush。发布后或静态资源仍旧时按授权单独处理缓存与资源版本。

### 关键字段
| 字段 | 取值 | 影响 |
|---|---|---|
| `page_full_cache` | 1=开 / 2=关 | 整页缓存（默认关） |
| `page_sections_cache` | 1=开 / 2=关 | **sections 局部缓存**——开启时 header-group/footer-group/snippet/section liquid 改动不刷新就是旧版 |
| `cache_mode` | 1=自刷新 / 2=手动 | 自刷新模式下理论自动，但实测 sections 缓存开启时仍可能看到旧版，**不依赖** |

### 历史实测结论（保留排查记录，不作为当前装修操作要求）
- `page_full_cache=2`（关）、**`page_sections_cache=1`（开，7 天）**、`cache_mode=1`
- 这解释了 §6.7「改 header-group/footer-group 必须 reflush 才生效」与 §6.9「snippet 不渲染」的根因——sections 局部缓存把编译/局部结果缓存住了
- templates/home.json 通常即时（不在 sections 局部缓存内），所以 home.json 改动经常"立即生效"

### 开发规则（替代历史关闭缓存要求）
通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

## 6.11 BLUETTI 1081 第四轮复盘：数据条单行 / 博客轮播 / 服务图标 / footer 订阅（2026-08-10）

1. **数据条（stats）单行**：修溢出用 `flex-wrap:wrap` 会让 5 条变 4+1 两行；要"单行可拖动"用 `flex-wrap:nowrap + overflow-x:auto + flex:1` 等分（放不下时横向滚动）。数字与说明用 `align-items:center`（baseline 会让说明偏下）。
2. **博客区（Blog Center）单行横滑轮播**：原站是单行可拖动，用 `grid 3 列` 会 3+1 两行；改 `display:flex + overflow-x:auto + scroll-snap`，卡片 `flex:0 0 360px`，配 `data-scroll=prev/next` 箭头。
3. **服务区图标**：icon-box 的 `image` 为空时渲染占位 SVG（灰块+泛用线稿）；需要真实图标时重做 custom-content 内联 SVG 线条图标（stroke 主题色），6 卡等高 + 单行滚动；PC 隐藏箭头（放得下就不需要）。
4. **footer 订阅输入框**：`email_placeholder` 配置有值但渲染时 `::placeholder` 继承输入框白字白底 → 看不见；需要 CSS `input::placeholder{color:#999!important}` + 输入框深色样式（`background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.25); color:#fff`）。footer 输入框在 `.f-newsletter-form` 下。
5. 🚨 **给注入脚本（bb-scripts-1 反引号 JS）追加内容必须保持数组逗号语法**：曾因插入行缺逗号 → 整个脚本 SyntaxError → header 收起/轮播等全部失效（styleInjected=false）。**改完注入 JS 必须验证**：`style[data-bb-custom]` 存在 + 功能测试，不能只看保存成功。

## 6.12-6.14 BLUETTI 1081 第五~七轮复盘合并：菜单样式覆盖与三级菜单（2026-08-10）

> 三轮均围绕 header 菜单，合并为一条；通用规则已入 rules.md H 与 common-issues.md §2。

1. 🚨 **header 下拉/mega 菜单只露一行 = 被 `overflow:hidden` 裁剪**：`header.f-header__desktop` 有 `overflow:hidden`（高度 70px）。修复：`header.f-header__desktop{overflow:visible!important; z-index:82!important}` + 面板白底/阴影/圆角/min-width。
2. 🚨 **覆盖主题规则注意 CSS 特异性**：主题用 `.section_id_xxx .f-header__desktop .f-header__center .f-menu__link{font-size:12px!important}`（0,4,0）盖过 `.f-header .f-menu__link{14px!important}`（0,2,0）。要用更高特异性：`header.f-header__desktop .f-header__center .f-menu__link.f-menu__link--main{font-size:14px!important}`（0,4,1）。两条都 !important 时比特异性。通用法：先 `getComputedStyle` 找匹配规则的 selectorText 与特异性，再用更高特异性 + !important 覆盖。
3. **菜单 hover 下划线出现在文字上方**：主题用 `.f-menu__link--main::after { position:absolute; top:4px }`。修复：`top:auto !important; bottom:0 !important` 放到底部。
4. **下拉菜单文字小/间距小**：修复用 `header.f-header__desktop .f-header__center .f-mega-menu .f-sub-menu a.f-menu__link{font-size:14px!important; padding:10px 14px!important}`（0,4,1）。
5. **三级菜单布局与美化**：level-1 分类（li relative）→ hover 右侧弹出 level-2 → level-2 项 hover 再弹 level-3（主题自带 CSS 控制，不依赖 header.js 被注释的 MegaMenu）。美化 CSS（bluetti-custom.css）：`.f-mega-menu{padding:18px 16px}`、`.f-sub-menu__item{margin:6px 0}`、`a.f-menu__link{padding:12px 18px; line-height:1.5; border-radius:8px}`、`.f-sub-menu--level-2/3{margin-left:12px; padding:8px; background:#fff; box-shadow:0 10px 30px; border-radius:12px; border:1px solid rgba(0,0,0,.05)}`。实测面板间隙 44px、行距 6px、内边距 12/18。
6. **"子项都是 Emergency Backup Sale / 空链接"是后台菜单数据错误，不是前端问题**——需要 menu API 配置正确子项。
7. **验证菜单**：用 CDP `Input.dispatchMouseEvent` 真实移动鼠标（不是 dispatchEvent mouseover），量 `level-2.left - (level-1.left + level-1.width)` 得面板间隙、`mega.bottom > header.bottom` = 未被裁剪；`getComputedStyle` 查 margin/padding/visibility。

## 6.15 BLUETTI 1081 第八轮复盘：custom-content 轮播改 Swiper（2026-08-10）

1. **custom-content 横向轮播改 Swiper（循环+拖动+分页）**：HTML 用 `swiper > swiper-wrapper > swiper-slide` 结构 + `bb-blog__prev/next` 按钮 + `bb-blog__pagination`；JS 在 bluetti-custom.js 里初始化：`new Swiper(el, { loop:true, slidesPerView:3, spaceBetween:20, grabCursor:true, simulateTouch:true, navigation:{...}, pagination:{type:'fraction'}, breakpoints:{...} })`。Swiper 全局已由主题加载（swiper-bundle.min.js）。
2. **箭头左右中部**：`.bb-blog__arrow{position:absolute; top:50%; transform:translateY(-50%); width:52px; height:52px; border-radius:50%; background:rgba(0,0,0,.35); color:#fff}`，prev left:8 / next right:8；右上角小箭头删除（head 不放 nav）。
3. **分页 1/N**：`pagination:{type:'fraction'}` → 渲染 `.swiper-pagination-current` / `.swiper-pagination-total`，样式化放底部居中（白字 + text-shadow）。
4. **全宽**：`.bb-blog{width:100%; box-sizing:border-box}`（去掉 max-width 1280）；注意与"限定宽度统一 1280"规则的区别：用户明确要求全宽的区域（如 blog 轮播）按全宽做。

## 6.16 BLUETTI 1081 第九轮复盘：8 个 custom-content 全部转真 section（2026-08-10）

1. **custom-content → 真 section 迁移清单（一次做对）**：① 写 `sections/bluetti-*.liquid`（{% style section.id %} + data-section-id + sectionblock + schema：language_input/image_picker/url/range/checkbox/textarea + presets）→ ② save 到 sections → ③ home.json 把该 section 的 type 改为新类型，把 HTML 数据提取到 blocks/settings（image 填 `{src, alt:{text,lang_params:[]},...}`，link 填 `{url_type:url, url_value, object_id, object_title}`，文字填 `{text, lang_params:[]}`）→ ④ 生成 `docs/theme/schemas/{identity}/<type>.json`（从 {% schema %} JSON 化）→ ⑤ 刷新缓存 + CDP 验证渲染。
2. **真 section 后图片/文字可在后台模版装修上传填写**（image_picker/language_input），这是相对 custom-content 的核心收益。
3. **类名兼容**：新 section 尽量保留原 custom-content 的交互类名（.bb-mp/.bb-scroll/.bb-reveal/.bb-blog__swiper 等），这样 bluetti-custom.js 的 initTabs/initScrollBtns/initReveal/initBlogSwiper 无需大改；若改了类名（如 bb-blog__swiper → bluetti-blog__swiper），JS 选择器要写成 `querySelector('.bluetti-blog__swiper, .bb-blog__swiper')` 兼容。
4. **Swiper section 要引 css**：`{{ 'swiper-bundle.min.css' | asset_url | stylesheet_tag }}`（主题不一定全局加载）。
5. **presets 的 card_type/category** 决定后台"添加卡片"时能否找到该卡片，新 section 必须给。

## 6.17 BLUETTI 1081 第十轮复盘：三级菜单间距美化（2026-08-10）

1. **三级菜单布局**：level-1 分类（li relative）→ hover 右侧弹出 level-2（独立 ul absolute/static 于父右）；level-2 项 hover 再弹 level-3。主题默认面板 padding 小、行距 margin 3px、链接 padding 10px 14px → 紧凑。
2. **美化 CSS**（bluetti-custom.css）：`.f-mega-menu{padding:18px 16px}`、`.f-sub-menu__item{margin:6px 0}`、`a.f-menu__link{padding:12px 18px; line-height:1.5; border-radius:8px}`、`.f-sub-menu--level-2/3{margin-left:12px; padding:8px; background:#fff; box-shadow:0 10px 30px; border-radius:12px; border:1px solid rgba(0,0,0,.05)}`。实测面板间隙 44px、行距 6px、内边距 12/18。
3. **验证**：CDP hover 一级→二级，量 `level-2.left - (level-1.left + level-1.width)` 得面板间隙；`getComputedStyle` 查 margin/padding。

## 6.18 BLUETTI 1081 第十一轮复盘：装修 data-key 联动 + 卡片渲染（2026-08-10）

1. 🚨 **新 section 每个可编辑字段都必须加 data-key，否则装修编辑器不联动**：卡片级 `data-key="settings.xxx"`，子卡片级 `data-key="blocks.{{ block_key }}.xxx"`，包住显示值的外层标签。缺失时后台改配置 → 中间预览直接空白（实测 awards 描述改后空白 = text 缺 data-key）。
2. **textarea 的 language_input** 渲染也要 `| language` + data-key；背景图 `image_picker` 用 `{{ x.src | image_url }}` 做 style background-image。
3. **改 liquid 时用"完整块替换"，不要小片 replace**：曾把卡片开标签替换成"新内容+原内容"导致 logo/title/text 重复渲染；先打印整块再替换。
4. **对比度**：awards 深色卡片底 rgba(16,20,28,.58) + 白字 OK；背景图遮罩右侧要够深（linear-gradient 右端 ≥.5），否则右侧卡片区白字压亮图看不清。
5. **数据校验**：迁移后 CES/CISION 等真实内容可能被测试值覆盖，交付前检查 blocks 内容不是 212121 这类测试值。

## 6.19 BLUETTI 1081 第十二轮复刻：footer 底部 1:1（法律链接/版权/支付图标/社交）（2026-08-10）
1. 💥 **footer 的 `custom_css` 里禁止用 `@media` 包裹规则**：footer.liquid 用 `| card_custom_css: section.id` 处理，该过滤器会把 `@media` 错误前缀化为 `.section_id_footer-xxx @media ...`（无效语法），整个 @media 块被浏览器丢弃。**关键布局规则必须写成顶层规则**（如 `.f-footer--middle .f-footer--accordion { flex-wrap: wrap !important; }`），桌面/移动差异改写到独立 assets CSS 文件里。
2. 💥 **footer 底部法律菜单（footer_bottom_menu）绑定**：`section_item_param.id` 填的是**菜单树的 s_id**（菜单 API 返回的 `s_id`，如 770 号菜单的 s_id=22），不是数据库 id=770！填 770 前台不渲染，填 22 才渲染。`section_item_data` 保持 `""`，服务端按 s_id 拉取。
3. **footer 底部布局对齐原站**（BLUETTI 结构）：上层 = Customer Support 电话（左）+ 支付图标（右）同行；下层 = 版权两行深灰小字（左）+ 法律链接横排深灰小字（右）；两层间有分隔线。实现：contact 块 description 内嵌 `bb-contact-row`（左电话 + 右 `<ul class="bb-pay-list">` 支付图标），`show_payment_icons=false` 关闭底部系统图标；版权用 `\n` 换行 + `white-space: pre-line`（HTML `<br>` 会被转义成字面量）。
4. **电话链接被全局 a 规则挤成块级换行**：`.f-footer--block-custom_text .f-footer--block-content a { display:block }` 会让 tel: 链接换行；contact 区需要 `display:inline !important` 恢复一行。
5. **社交图标真实类名是 `.social-media-links`**（不是 `.f-social-links`）；订阅输入框 wrapper `.f-newsletter-form__input-wrapper` 默认白底，需覆盖 `background:transparent !important; border-radius:999px !important` 才能与深色页脚融合。
6. **验证教训**：Cookie/政策提示条（fixed 底部）会遮挡 footer 底部，宿主 AI 视觉 视觉会误判"版权/法律链接缺失"。截图前先保留默认状态检查遮挡和可关闭性；需要补充观察遮挡区域时关闭提示条，并用 CDP 读 innerText/legalCount 做 DOM 层确认，再让 宿主 AI 视觉 看。
7. 列标题：原站为较细灰色（font-weight 500 / #8a8f98），不是全大写；复刻用 `text-transform: capitalize` 首字母大写即可。

## 6.20 BLUETTI 1081 第十三轮复刻：服务保障条 1:1 图标还原（2026-08-10）
1. 💥 **从原站 DOM 提取 SVG 图标时，不能只抓 `<path>`/`<polygon>`**：Refer a Friend 图标含两个 `<ellipse>`（人物头部），只提取 path 会渲染成"无头扁半圆"。必须覆盖 `path / polygon / ellipse / circle / rect / polyline / line` 全部元素类型（`matchAll` 逐个抓取并按属性重建）。
2. **原站服务保障条结构**（index-new-support）：白底 section + 6 张 `bg-[#F8F9FC]` 浅蓝灰圆角卡片（grid 桌面 6 列 / 平板 3 列 / 移动 2 列），图标 56px 实心黑 `fill:black`，文字 `text-sm font-normal text-neutral-700`（14px/400/#404040）。
3. **图标用 `fill="#000"` 而不是 `fill="currentColor"`**：currentColor 会继承卡片 color（#404040），图标不够黑；原站是纯黑 fill。
4. **waimaoya 自研 section 的图标兜底方案**：在 schema 增加 `icon_type` select（内置原站同款 SVG），图标未上传时按类型渲染；`image_picker` 保留作自定义覆盖。这样后台可切换且不依赖外链素材。
5. **验证**：CDP 检查 `svg path/ellipse` 数量 + 宿主 AI 视觉 视觉对比（原站截图 vs 复刻截图），6 个图标逐一核对形状。

## 6.21 BLUETTI 1081 第十四轮复刻：装修后台 iframe 下自研 section 不显示（{% sectionblock %} 包装器）（2026-08-10）
1. 💥 **装修模式（iframe 带 `oseid`/`template_type=home`）下，`{% sectionblock block_key %}` 会给每个 block 外包一层 `<div class="section_block_id_xxx">`（display:block）**：普通预览（无 oseid）不输出该包装器，所以"直接访问正常、后台装修不显示"是这类自研 section 的典型症状。
   - 症状实测：`.bluetti-scene` 高度塌陷为 0（grid 行高作用在包装器上，卡片内 img 是 absolute 无撑高）；`.bb-story` 宽高全 0（flex-basis 作用在包装器上，卡片 aspect-ratio 无宽度可算）。
2. ✅ **修复：给包装器加 `display: contents`**，让包装器在布局上"透明"，卡片直接参与父容器 grid/flex 布局：
   ```css
   .bluetti-scenes__grid > [class^="section_block_id_"] { display: contents; }
   .bb-stories__track > [class^="section_block_id_"] { display: contents; }
   ```
3. 🚨 **所有用 `{% sectionblock %}` 的自研 section，如果父容器是 grid/flex 且布局依赖"卡片是容器的直接子元素"，都必须加这条兜底**。排查方法：装修 iframe URL（带 `oseid=` 参数）用 CDP 检查 `getComputedStyle(包装器).display` 与卡片 rect；不要只看普通预览。
4. **验证要点**：修复后在真实后台编辑器 iframe 验证包装器下的卡片尺寸，再生成完整前台签名地址核对 active/key 与尺寸（scenes 610×472、stories 300×400）。两项独立检查，不把 iframe 参数混入完整预览，也不要求修改全店缓存。
5. **新增自研 section 的铁律**：写完 section 后必须用装修 iframe URL 验证一次（不能只在普通预览验证），否则后台装修会显示空白/塌陷。
## 6.22 BLUETTI 1081 第十五轮复刻：Become a Bluettier 新卡片开发（2026-08-10）
1. **原站"宽图"其实是拼接图**：Become a Bluettier 区域的原站素材是一张 1213x396 拼接图（左购物袋+金币、右上一家三口、右下孩子在草地）。需要三图网格时，先从原站 DOM 拿拼接图 URL → 下载 → 按比例裁剪成三张独立素材（左 2/3 宽、右上 1/3 高一半、右下 1/3 高一半）→ 上传 waimaoya 获取 CDN URL。
2. **新卡片结构**（bluetti-bluettier）：顶部 description（16px 灰）+ heading（34px 粗）+ 右侧黑色胶囊按钮（`border-radius:999px; background:#111`）；下方三图网格 `grid-template-columns:2fr 1fr; grid-template-rows:1fr 1fr; gap:16px`，左大图跨两行、右上/右下各一行。
3. **高度对齐关键**：右侧小图用 `aspect-ratio:2.13/1`（横向长方形），让右侧两图总高 + gap ≈ 左图高；不要用正方形比例，否则右侧总高超过左图、左侧下方留白（实测 65% → 80% 相似度）。
4. **新 section 必须同步**：`assets/<type>.css` 独立文件（铁律）→ `sections/<type>.liquid`（schema + data-key + sectionblock）→ `templates/home.json` 注册（替换被删卡片位置 + 删旧 section）→ `docs/theme/schemas/{identity}/<type>.json`（装修管线识别字段）→ 装修 URL（oseid）验证包装器兜底。
5. **data-key 联动**：description/heading/button_label 用 `data-key="settings.xxx"`，block 图片用 `data-key="blocks.{{ block_key }}.image"`，确保后台改字段即时预览。
6. **验证陷阱**：宿主 AI 视觉 视觉对"按钮垂直位置/左对齐"可能误判（实测 DOM 坐标已完美对齐仍被 宿主 AI 视觉 说偏），以 CDP getBoundingClientRect 为准；lazy 图片在 headless 截图时可能未加载，用 img.complete + naturalWidth 判断。
## 6.23 BLUETTI 1081 第十六轮修复：荣誉奖项卡片一大一小（Liquid 多余 </div>）（2026-08-10）
1. 💥 **`{% for %}` 循环内每轮多一个 `</div>` 会把容器提前闭合**：awards 的 track 循环里卡片 div 后多写了一个 `</div>`，第一张卡片后的多余闭合把 `.bb-awards__track` 关掉了，第二张卡片掉到容器外、宽度变成父容器全宽 → "一张 340px、一张 708px 一大一小"。
2. ✅ **修复**：删掉循环内多余的 `</div>`（每轮只闭合自己的卡片）；track 改 `display:grid; grid-template-columns:repeat(2,1fr)` 一行两列等宽，卡片 `width:100%` 自适应；移动端单列 `grid-template-columns:1fr`。
3. 🚨 **预防**：Liquid 循环块结构必须逐层配对检查（for/sectionblock/card 的开闭标签），改完保存后 CDP 实测每个子项 rect（宽度一致、同 y 同行），不靠视觉猜；怀疑结构错乱时打印该容器 outerHTML 看实际 DOM 层级。
## 6.24 BLUETTI 1081 第十七轮修复：深色 section 标题被全局 h2/h3 颜色覆盖（2026-08-10）
1. 💥 **深色背景 section 的容器设了 `color:#fff`，但 h2/h3 仍渲染成 `#111`（看不清）**：主题全局 h2/h3 颜色规则特异性高于继承的容器 color。实测 bluetti-slogan 容器 color=#fff，标题/子标题实际 computed color=#111（深灰压黑底）。
2. ✅ **修复**：标题与子标题显式写 `color:#fff!important`（`.bluetti-slogan__title{...;color:#fff!important}`、`.bluetti-pillar h3{...;color:#fff!important}`）。
3. 🚨 **预防**：自研深色 section 的标题/子标题必须显式 color + !important，不能只靠容器继承；写完用 CDP getComputedStyle 验证 h2/h3 实际颜色（不是只看容器）。
4. **验证陷阱**：截图滚动位置不对会导致 宿主 AI 视觉 把其他浅色区域当成本区域（误判"背景变白/内容消失"）；确认以 CDP rect + computed background/color 为准，或做元素级精确截图。
## 6.25 BLUETTI 1081 第十八轮修复：footer 订阅区左右布局（表单+社交图标同行）（2026-08-10）
1. **footer newsletter 订阅区对齐原站布局**：订阅输入框缩小（max-width:480px）与社交图标同一行（左表单 + 右图标、垂直居中）。
2. 💥 **改成 flex 布局时必须写 `display:flex !important`**：只写 flex-direction/align-items 等属性但漏 display:flex，容器仍是 block、flex 属性全部无效（实测社交图标仍在第二行）。
3. **空 desc 段落会占满宽把表单挤下去**：`.f-footer--block-newsletter-desc` 为空但 block 宽 100%，需 `display:none !important` 隐藏，否则 flex 布局中它占一行导致表单和图标错位。
4. **验证**：CDP 断言 content `display=flex`、formRect.x < socialRect.x、`|form.y - social.y| < 60`（同行垂直居中），再截图 宿主 AI 视觉 确认。
## 6.26 BLUETTI 1081 第十九轮修复：footer 三块间距过大（padding 叠加）（2026-08-10）
1. 💥 **footer 区块间距过大的根因是各层 padding 叠加**：主题 footer 每层 block 默认 `padding-top/bottom:80px`，订阅区(80) + 链接列(80+80) + contact(80+80) + contact 行 margin-top(26) 叠加，导致订阅区→链接列约 116px、链接列→客户支持行约 186px 空白，footer 被视觉分成两半。
2. ✅ **修复**（footer-group.json custom_css 顶层规则，不用 @media）：订阅区 `padding-bottom:36px`、链接列 `padding-top:40px; padding-bottom:36px`、contact 块 `padding-top:20px`、contact 行 `margin-top:0`。调整后：订阅→列 76px、列→客户支持 20px、客户支持→版权 36px。
3. 🚨 **预防**：改 footer 间距前先 CDP 测量各层 `paddingTop/paddingBottom/marginTop` 与 `getBoundingClientRect` 的 gap，判断是哪个 padding 叠加；一次性把所有层调到协调值，不要只改一层。宿主 AI 视觉 视觉对"间距过大/过小"判断不稳定，以数值断言为准（如 gap 目标 30-80px）。
## 6.27 BLUETTI 1081 第二十轮修复：blog 轮播手机端显示 3 张拥挤（Swiper breakpoints 缺 0 断点）（2026-08-10）
1. 💥 **Swiper breakpoints 必须包含 `0` 断点**：只配了 480/768/1024，手机（<480px）无匹配断点会回落到默认 `slidesPerView:3`，导致手机显示 3 张拥挤。
2. ✅ **修复**：breakpoints 改 `{ 0: { slidesPerView: 1 }, 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }`。验证：手机 390px 显示 1 张、平板 768px 显示 2 张、桌面 1440px 显示 3 张（CDP 检查 `s.params.slidesPerView` + 可见 slide 计数）。
3. 🚨 **预防**：所有 Swiper 轮播必须显式配 0 断点（手机 1 张可拖动），不能只配中/大屏断点；三端验收时用 CDP 断言 `visibleCount`（滑动可见卡片数），不能只看截图。
## 6.28 BLUETTI 1081 第二十一轮修复：轮播右上角箭头过小（bb-scroll-btn 无样式）（2026-08-10）
1. 💥 **`.bb-scroll-btn` 若没有独立样式，会渲染成默认 button 的小文本箭头（约 12-14px、不可点）**：自研轮播（如 bb-stories）的左右切换按钮必须显式定义圆形按钮样式。
2. ✅ **美观按钮样式**：`width:44px;height:44px;border-radius:50%;background:#111;color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.12);` hover 换主题蓝 `#0071E3` + scale(1.05)。
3. 🚨 **预防**：自研 section 用到 `<button class="bb-scroll-btn">` 或类似导航按钮时，必须定义完整按钮样式（≥40px 触摸目标、圆形/圆角、有背景色），不能依赖默认样式；写完 CDP 查 computed width/height/bg/radius 验证。
## 6.29 BLUETTI 1081 第二十二轮修复：场景分类手机端 2 列拥挤 + "6张"误判排查（2026-08-10）
1. 💥 **自研 grid 卡片区手机端必须显式单列**：bluetti-scenes 手机端 CSS 用了 `grid-template-columns:repeat(2,1fr)`，5 卡在手机上挤成 2 列 3 行、卡片被压到 166px 宽，非常拥挤。用户要求"手机一行一个"→ 改 `grid-template-columns:1fr` + 每个卡 `grid-column:1/2; grid-row:auto`（Home 可 `grid-auto-rows:300px` 更高），其余 190px。
2. **"数成 6 张"的排查方法**：先 CDP 数 `.bluetti-scene`/grid children 实际数量（当前确为 5），再截图对比目标；若视觉模型或用户数出 6 张，检查是否把相邻区块（如 "Hear from the Pro" 用户故事轮播）误计入。
3. 🚨 **预防**：所有 grid 卡片区必须三端验收——桌面看结构（左大右宽+3 小）、手机看单列；用 CDP `gridTemplateColumns` 断言列数，不靠截图猜；截图对比目标时把相邻区块一起截入便于区分归属。
## 6.30 BLUETTI 1081 第二十三轮修复：装修后台编辑文字不联动（自研卡片禁用"一次性初始化"动画类）（2026-08-10）
1. 💥 **根因：自研 section 用了自定义 `bb-reveal` 动画类（初始 `opacity:0`，靠 JS `initReveal` 一次性加 `is-in` 才显示）**。装修后台编辑文字失焦后，`iframeGetDataFn`（check-mode-iframe-methods.js）会调用 `/api/init/get-section-html` 用**服务端重新渲染的 HTML `replaceWith` 整个 section**——新 DOM 里 bb-reveal 元素没有 `is-in`，而 `initReveal` 只在页面加载时执行一次，不会再对新 DOM 触发 → **内容永远 opacity:0 不可见**（编辑联动"看起来失效"）。
2. ✅ **修复**：awards 移除 `bb-reveal` 类（`class="bb-awards__left"` / `class="bb-awards__cards"`），内容始终可见。
3. 🚨 **铁律（自研 section 接入装修检查模式）**：
   - **禁止用"初始隐藏 + 一次性 JS 初始化"的自定义动画类**（如 bb-reveal/自定义 reveal），装修后台 replaceWith 后不会重新初始化 → 内容消失；如需滚动动画，用系统机制 `f-scroll-trigger animate--{{ animation_effect }}`（系统卡片 press/collection-tabs/product-tabs/slider 均如此，replaceWith 后无此问题）。
   - 新 section 必接三件套：`data-section-id="{{ section.id }}"`（section 标签）+ `{% sectionblock %}`（blocks 循环）+ `data-key`（每个可编辑字段外层标签，`settings.xxx` / `blocks.{{ key }}.xxx`）；textarea 也加 data-key + `| language`。
   - **验证必做**：装修 URL（带 `oseid=`/`template_type=home`）用页面全局 `api.get` 调 `/api/init/get-section-html` 取重新渲染 HTML，确认**不包含会隐藏内容的类**（bb-reveal 等）且替换后内容 opacity=1；不能只在普通预览验证。
4. **排查路径**：装修编辑不联动 → ① CDP 查 data-key 是否存在于 `.section_id_<cardID>` 下；② 调 get-section-html 看新 HTML 是否含隐藏类/无 is-in；③ 检查 `cardUniqueConfiguration` 是否覆盖该 cardType（系统内置 cardType 才处理）。
## 6.31 BLUETTI 1081 第二十四轮修复：全部自研卡片 data-key 补齐与位置修正（2026-08-10）
1. 💥 **data-key 必须放在"只包含该字段值"的叶子元素上，不能放在卡片容器（`<a>`/`<div>`）上**：check-mode 脚本 `updateDomByDataKey` 用 `$el.html(val)` 直接赋值，若 data-key 在整卡 `<a>` 上会把**图片/子结构全部替换成文字**（实测 scenes/stories/blog/services 的 data-key 原在 `<a>` 上）。
2. 💥 **每个可编辑文本字段都要有 data-key**，不能只加部分：stats 缺 suffix/label、mostpopular 缺 tab/badge/slogan/spec/price/old_price、stories 缺 tag、blog 缺 category、slogan 缺 text。
3. ✅ **修复清单**（9 个自研卡片全部覆盖）：
   - bluetti-stats：title/subtitle + number/suffix/label
   - bluetti-mostpopular：heading + tab_1-4 + badge/name/slogan/spec/price/old_price
   - bluetti-scenes：heading + title
   - bluetti-stories：heading + tag/title
   - bluetti-slogan：title + title/text
   - bluetti-blog：heading + category/title
   - bluetti-services：title
   - bluetti-bluettier：description/heading/button_label（image 字段移除 data-key，走重渲染）
   - bluetti-awards：title/text/link_label + logo/title/text
4. 🚨 **校验方法**：装修 URL（oseid）下 CDP 遍历 `.section_id_<cardID> [data-key]`，断言每个元素 `tag∈{H2,H3,P,SPAN,A,DEL}` 且 `querySelector('img')===null`、`children.length≤1`（容器上残留 data-key = 修复目标）；对照 schema 的 language_input 字段逐一核对 data-key 覆盖。
## 6.32 BLUETTI 1081 第二十五轮修复：轮播/动态宽度卡片必须"无 JS 也好看"（SSR/初始 HTML 兜底）（2026-08-10）
1. 💥 **Swiper/动态宽度卡片必须用纯 CSS 给初始 HTML 定好宽度**：`.bluetti-blog__card`（swiper-slide）之前没有默认宽度，JS（Swiper）未加载/未初始化时卡片堆叠无宽度、UI 全乱；首次渲染（服务端 HTML / 慢网 / JS 禁用）都要直接好看。
2. ✅ **修复**（bluetti-blog）：容器 `overflow:hidden`；卡片 `flex-shrink:0; width:calc((100% - 40px)/3)`（桌面 3 列，gap 20）；`@media(max-width:1023px)` 改 2 列 `calc((100% - 20px)/2)`；`@media(max-width:640px)` 改 `width:100%`（手机 1 列）。验证：CDP `Emulation.setScriptExecutionDisabled=true` 后三端卡片均正常（手机 342px / 平板 350px / 桌面 451px，swiperInit=false）。
3. 🚨 **铁律：任何依赖 JS 的轮播/横向滚动/动态宽度卡片，必须先用纯 CSS 铺好初始布局**——JS 负责增强（拖动/自动播放），CSS 负责底线（宽度/列数/高度/图片撑满）。开发新卡片时用 `setScriptExecutionDisabled(true)` 模拟无 JS 首渲染验证三端。
4. **Swiper 卡片 CSS 要点**：slide 需 `flex-shrink:0`（防压缩）+ 显式 `width`（PC/平板/手机断点）；容器 `overflow:hidden`（未初始化时防横向溢出）；高度用固定值或 aspect-ratio，不依赖 JS 计算。
## 6.33 BLUETTI 1081 第二十六轮修复：场景分类非对称 grid 布局（第一行左大右小 + 第二行 3 等宽）（2026-08-10）
1. **目标布局**（BLUETTI 场景分类）：第一行 2 卡——左大（2/3 宽）+ 右小（1/3 宽）**同高度**；第二行 3 卡**等宽**（各 1/3）。
2. ✅ **实现**（6 列 grid，`grid-auto-rows:230px`）：`home{grid-column:1/5;grid-row:1/2}`、`rving{grid-column:5/7;grid-row:1/2}`、`outdoor{1/3;2/3}`、`power{3/5;2/3}`、`sun{5/7;2/3}`；手机端全部 `grid-column:1/2;grid-row:auto` 单列。
3. 🚨 **注意区分两类非对称布局**：①"左大跨两行 + 右上宽 + 右下 3 小"（左卡 1/4 跨 1-3 列 2 行高）；②"第一行左大右小同高 + 第二行 3 等宽"（左卡 1/5 单行高、右卡 5/7）。以用户截图/原站为准，不要套错。
4. **验证**：CDP 断言两行左边缘 x 一致（桌面 home x=104 = outdoor x=104）、第一行两卡同高、第二行三卡等宽；宿主 AI 视觉 视觉对非对称 grid 的对齐可能误判（实测误报"未对齐"），以数值为准。
## 7. is_system 与 develop_tree 语义（2026-08 实测确认）

- 🚨 **`is_system` ≠ 二次开发（官方定义）**：`is_system=true` = 系统模版文件（系统自带）；`false` = 用户在代码编辑器自己添加的文件。它**不表示是否修改过**，也不等于二次开发。判断"是否二次开发"一律用 `develop_tree`（一次 file-tree），**禁止逐个 get-file-content 读 is_system**。
- ✅ **develop_tree 权威口径（2026-08 实测确认）**：`develop_tree` = **修改的系统文件 + 创建的新文件**（通过 file-content-save 产生），按目录返回 `assets` / `config` / `layout` / `locales` / `sections` / `snippets`（**templates 不纳入**）。修改系统文件或新建文件后，重新访问 file-tree API 即可在 develop_tree 看到。
  - 实测（模版 1081）：develop_tree = `{"assets":["3232.js","base.css","test.js"],"snippets":["custom-code-body.liquid"]}`——assets 新建 js、重写 base.css、snippet 保存都立即出现
  - **判断某文件是否二次开发 = develop_tree 包含该文件（唯一权威）**
  - 判断文件是系统/用户新建 → 读取时的 `is_system`（true=系统自带，false=用户新建；新建文件 is_system=false 且一定在 develop_tree，修改过的系统文件 is_system=true 但也在 develop_tree）
  - 两者结合兜底：develop_tree 命中的走 API；is_system=false 的也走 API（不会误用磁盘快照）
- 相关工具：`file-cache.js`（L2 惰性预热 develop_tree + save 后 markDeveloped 就地补丁）、`theme-status.js`（一次 file-tree 输出开发文件总览）、`theme-snapshot.js --dev`（只快照开发模块文件，秒级，替代超时 --all）。

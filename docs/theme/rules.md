# 主题铁律（Theme Rules）— 装修与二次开发共用

> 规则权威文件。`theme.md`（装修）与 `dev.md`（二次开发）只保留流程，规则全部集中于此。
> 任何模版任务必须先读完本节；与 SKILL.md 全局铁律冲突时，更严格者生效。
> 💡 **实战经验与已修复 Bug 清单见 `lessons.md`**（装修前必读，避免重复踩坑）。

## 规则零：每次独立，禁止携带记忆（最高优先级）

每次模版装修/开发请求都是**全新独立请求**，与之前任何一次完全无关：
- 严禁从会话上下文/摘要中读取上一次的模式、颜色、示例模版、产品类型等信息
- 每次必须完整走：匹配 sample → 列出三种模式 → 收集商品 → 收集配色 → 展示方案 → **停止等待确认**
- 即使连续提交完全相同的请求，也是两次独立任务，各走各的完整流程
- 🎯 可保留/查阅：工具/API/脚本用法、bug 修复经验、skill 改进点、**静态配方**（`recipes.md`）、配色方法（`color-design.md`）——这些属于文档知识，不算跨任务记忆；不可保留：任何特定模版的选择、配色、文案

## 规则零点五：统一图片来源优先级（装修与开发共用）

图片任务统一由来源解析器处理，顺序为：**用户显式图片映射 → 当前宿主智能体原生图片生成 → 本地图片文件夹 → 用户已选择且已配置的外部 Provider → 安全回退/缺图记录**。宿主具备原生能力时不得改调外部 Provider；宿主不具备原生能力时才检查本地目录，本地无合适素材后才调用外部 Provider。Codex 仅是可能的宿主示例，不是唯一实现。历史条款中“参考站采集/本地/AI”顺序仅适用于智能建站的明确特殊模式，不覆盖普通模版装修。图标仍可先使用精确 Iconify 语义图标；无命中时遵循同一宿主→本地→外部 Provider 顺序，禁止几何占位图。

## A. 流程控制（装修）

1. **必须从 sample store 匹配示例模版（不可跳过）** — B2C → `sample-store.js --identity=new_default_theme`；B2B → `--identity=new_default_theme_b2b`。样例由 base + family + industry 层按需物化到会话 temp；基于匹配的 home.json 修改，不凭空构造。
   - ✅ 可改：`color_scheme` 引用、文案、图片 URL、collection/product ID
   - ❌ 禁止：改 section `type`、`order`、block 数量、结构参数（`padding`/`container`/`card_style`/`layout`/`grid`/`show_*`）；🚨 不可自增/删装修卡片
   - 🎯 核心原则：**维持原样版面结构，只换配色 + 文字 + 图片**
   - 🚨 一张图片不可出现在 2 个不同卡片；只替换原本有值的文字字段；文字长度参考原值
   - 🚨 custom-content 的 `type:"html"` block 的 `settings.code` 维持原样，不修改
   - 🚨 用 `fill-text.js` 填充文案（禁止硬编码 section 类型假设），填充后打印 `getUpdateSummary(home)`
2. **强制确认流程（每次都要，三段式）** — 第 0 段 `get-addons-theme-list` 能力检查 → 第 1 段收集（**必填仅商品信息**，其余一行列默认值）+ 紧凑丰富化画像 + **写入 `temp/_theme_plan.json`**（`theme-plan.js init`）→ 第 2 段输出精简确认卡（决策点表）→ **停止，等用户明确说"确认/继续/执行"** → `theme-plan.js set confirmed=true` → 才进入 §5.0。除非用户明确写"跳过确认"，否则强制。确认后增量修改：`theme-plan.js set <key>=<value>`，不重跑确认。
3. **AI 先充实内容再执行（紧凑输出）** — 信息不足时必须充实（子类/客群/调性/趋势），不能歪曲用户意思；充实内容必须展示给用户确认。产品画像至少 8 维度（6 必填：品类/客群/风格/卖点/场景/关键词 + 至少 2 选填），**禁止价格维度**；以紧凑 6-8 行输出，展示后一句提示用户核对，不展开长描述。
4. **新模版创建后立即重命名** — 格式 `{颜色描述} {商品类型}-{品牌名}`，不等装修完成。
5. **严禁自动发布** — 自检通过后停止，给预览 URL，等用户明确说「发布」才调 `shop-publish`。
6. **装修预览不修改全店缓存** — 保存回读后使用新签名地址验收，不自动关闭整页/区块缓存，不要求每轮清空全店。发布后按既有授权刷新并检查正式 URL；静态资源仍旧时另查版本或针对性刷新。
7. **混合任务规则（装修+开发）** — 装修中需要结构调整（新增/删除/重排 section、改 block、改 schema、改 CSS/snippet/liquid）= **开发操作**：必须用户明确要求，或确认卡勾选"允许结构调整"；执行走 `workflow.md` 开发子流程（备份 → 小步 → 校验 → 影响检查），完成后回装修主流程。未经授权的结构调整 = 违规（默认装修模式保持结构不动）。

## B. 文案与图片

116. **🚨🚨 宿主原生图片能力铁律（v4.10.1，最高优先级）** — 先读取 `host-capabilities.js` 的显式能力契约。宿主声明具备图片理解或生图能力时，直接使用宿主能力完成参考图/本地图/装修截图分析及图片生成，不要求 qwen、see、外部视觉 API 或外部生图 Key；Node 脚本只生成结构化任务、尺寸与上传要求。宿主未声明原生能力时，才使用用户已配置的外部 Provider/视觉适配器；不得根据 Codex、Claude、Cursor 等 Agent 名称猜测能力。下文 qwen/see 旧表述统一按本规则解释。

7. **文字+图片+配色一次完成** — 确认后禁止分步询问。图片策略：精简（>24 张合并子卡片）→ 收集全部 prompt → 分组 [6 张/批] → 串行 `genImageBatch` → 并发 6 张/150s/重试 1 次。图标类自生成，不调 AI。
8. **图片 prompt 四层结构（图文强相关）** — 每张 AI 图按 ①店铺品类锚点（`--product` → 卡片文案 → section 类型，图片永远围绕商城主营品类）→ ②卡片文案语义角度（当前图片所属 block 标题 > section 标题，`visually conveying the story of "..."`）→ ③视觉差异化（角度/光照/背景/氛围/产品变体轮换，同卡多图不雷同、卡间有差异）→ ④主题配色（`colorGuide` 与模版一致）组织；🚨 图片严禁出现文字/字母/logo/水印。
9. **AI 图片必须严格按用户商品信息生成** — prompt 基于本次商品描述；禁止自由发挥、禁止按历史联想。`decorate-images.js` 必传 `--product="<商品类型>"`；改 `--product` 重生前必删 `temp/_img/theme-<id>/` 缓存并清空已填图片字段。
10. **AI 生图前先丰富文案** — 文字太简短时先丰富（产品特征/材质/场景/风格关键词）再生成 prompt。
11. **图片上传后必须记录真实尺寸** — 用上传 API 返回的 `width/height/ratio` 原样写入，禁止猜测值。
12. **模板自带图片全部 AI 替换** — 用 `.liquid` schema 的 `image_picker` 扫描（不用 home.json 文本搜 http）。
13. **图片三层扫描** — ① schema `image_picker` ② `custom_css` 的 `background-image: url(...)` ③ custom-content HTML `<img>`，三者全查。

108. **图片上传两种方式铁律** — 上传图片时：本地文件→方式一（`image_base64encode`+`image_name`）；**在线图片 URL→方式二（`img_url` 直传，服务器下载存储），禁止先下载到本地再 base64 上传（非常慢）**。两种方式二选一，禁止同时传 `img_url` 与 base64 参数；统一走 `scripts/base/upload-image.js`（URL 自动方式二、本地自动方式一），规范见 [upload](../base-images/upload.md)。

109. **🚨🚨 装修内容质量铁律（v6.102）** — 任何装修文案生成前必须先走 [content-quality.md](./content-quality.md) 的 8 阶段流程（店铺上下文 → 商业模式策略 → 模块角色定义 → 差异化内容 → 去重 → 评分优化）。**每个模块必须有明确商业目的；每张卡片必须回答不同的买家问题并使用不同内容角度；同一页面相似度 >70% 必须重写；Feature/Card 描述 ≥40 词、About ≥150 词；禁止高频无事实营销词（high quality/best/excellent/professional/leading/top/premium）；未确认事实（年限/面积/认证/客户名/产能）一律不写，占位用明显占位符**。内容评分 <80 分自动重写；装修后运行 `node scripts/theme/check-content-quality.js <theme_id>` 硬门禁（v6.105）：营销词密集（单字段 ≥2 次或整页 ≥8 次无事实支撑营销词）与同 section 卡片相似度 >0.7 均为违规 exit 2。

110. **🚨🚨 默认装修模式「与示例模版一致」硬门禁（v6.103）** — 装修模式=默认（结构不动，换文案/图片/配色）时：**图片**——示例模版某图片配置项未配置图 → 装修后也必须为空（禁止乱加图）；示例已配置图 → 必须替换为 AI/本地图（或本地化的示例原图），不得为空、不得引用三方域名。**文字**——示例模版文本配置项有值 → 必须更换文字且长度落在示例字长 0.5x~2.0x；示例文本为空/不存在 → 不得新增文字。匹配基准=「section 类型 + 字段」（不能用完整路径，主题与示例的 section key 是随机后缀，路径比对可被绕过）。装修后自动执行 `check-image-parity.js <theme_id> --template=<示例>` 与 `check-text-parity.js <theme_id> --template=<示例>`，违规 exit 2；decorate-images 带 `--template` 时自动跳过示例未配置的图字段；**图标兜底链路（v6.104）**：Iconify（语义）→ AI 生图 → 本地图 → 仍无合适图时保留示例原图标，但必须下载（SVG 转 PNG）→ 上传店铺本地 → 使用本地路径，禁止直接引用三方域名；verify-theme 带 `--template` 时对示例为空的图字段豁免空图告警。**总原则（v6.107）：默认模式下尽量保存与示例模版一致的格式**——① 示例某图片配置项已配图 → 替换该图片（AI/本地，找不到则本地化示例原图）；② 示例未配图 → 不新增图片；③ 示例标题/副标题/描述等文本已配文字 → 替换文本且长度与示例相当（0.5x~2.0x）；④ 示例未配文字 → 不填文本。字段、结构、卡片类型均保持与示例一致，只替换内容。（v6.108：本规则为**装修管线中间约束**；最终浏览器总检查是唯一验收依据，发现视觉问题时可按 issues 自由修复，不受本规则阻塞。）
111. **🚨🚨 模版装修「Codex Chrome 真实加载检查」铁律（v5.0.1）** — 装修前按 docs/theme/responsive-qa.md 发现宿主实际提供的工具并实测页面自动化及真实交互 Chrome；具体工具缺失记录等价实现或未验收。不得猜测插件名称、自动安装一组插件或超出授权修改全局配置。装修完成后（任何模式）先运行 `node scripts/theme/qa-rendered-visual.js <theme_id>` 取得 1440/768/390 三视口机械检查与截图，再使用 Codex Chrome/宿主真实交互 Chrome 打开 `preview-url.js --path=/ --theme-id=<id>` 当次输出的新签名地址，核对实际页面 active 与本次 key；各视口重测重新生成。必须读取并确认可见导航、主内容、各 section 标题/内容、页脚，检查图片加载、控制台错误、三端布局并执行至少一个关键交互；截图直接使用 Codex/宿主原生图片理解能力审查。**Playwright/CDP、本地无头浏览器、脚本、DOM/HTML/API 回读只能作为辅助证据，不能替代真实交互 Chrome 验收**。若沙盒、Windows ACL、插件或连接异常，必须先修复并重试；需要应用重启或管理员处理时标记阻塞/未验收。截图、结构摘要、控制台结果、交互记录、`qa-*.jpg` 与 `qa-report.json` 都作为交付证据。

112. **🚨🚨 装修卡片间距合理范围硬门禁（v6.109）** — 首页相邻装修卡片衔接间距（上一卡 padding_bottom + 当前卡 padding_top）必须落在 **30~120px**（用户标准 80-120px 为优；过小贴边、过大空洞），**任意相邻视觉卡衔接 >120px 即违规**。另测真实浏览器视觉间距（相邻 section 包围盒差 >60px 判定为 margin/自定义 CSS 撑大间距）一并拦截，防止绕过。门禁：设置层 `theme-spacing-check.js <theme_id>`（默认模式，违规 exit 1）+ 浏览器层 `qa-rendered-visual.js` 布局门禁（spacing 违规 → exit 2）；theme-new Step 6.5 先自动运行 `normalize-section-padding.js` 归一化再检查，检查失败 exit 2 阻断交付；custom-code/custom_css 不参与相邻断言。

113. **🚨🚨 最终视觉评分硬门禁：PC/手机双端评分 + 找原因→修复→真实 Chrome 重检（v4.9）** — 最终 UI 评分必须在 PC（1440px）与手机（390px）双端独立完成，双端均 ≥85（A 级）才通过；单端 <85 即失败。每次不达标都要分析 `qa-report.json`、真实 Chrome 截图、可见 DOM、控制台与交互证据，定位间距、配色、图片、内容错配或响应式根因，按 issues 自由修复后重新运行机械 QA，并在真实 Chrome 中刷新/重新加载复检。**不得以轮次上限、视觉服务缺失、客观原因或人工待核对绕过**；评分缺失、原生视觉失败、任一视口无有效结果、Chrome/Playwright 未连接都视为未完成。确需用户安装/启用 Chrome 扩展或处理外部环境时，只能报告阻塞并等待恢复，不能交付未验收模版。

> **视觉能力不得伪装（v4.10.1）**：宿主声明原生图片理解能力时必须实际使用；未声明时可使用用户已配置的外部视觉适配器。交互浏览器或视觉调用受沙盒、权限、连接状态影响时，保持阻塞，不得以 DOM、HTML、无头截图或“待人工核对”冒充最终验收。

## C. 配色

14. **背景色修改规则（按模式）** — 严格模式禁止改 background；默认/宽松可改（白色背景也可按主题色调整）。
15. **AI 图片配色与主题一致** — `buildColorGuide(color_scheme)` 自动把主题色/风格注入 prompt（default/scheme-*→暖中性、footer→深蓝灰、badge→高饱和强调，其余按语义色板匹配）；禁止遗漏。
16. **多层级配色，不能全用 default** — 顶（badge-*+default）/内容（default+scheme-* 交替）/底（footer）三区节奏；多个 section 不能全用 default；scheme-* 间区分度 >30%。
17. **18 字段完整替换** — 从 sample 复制 `color_schemes` → 扫描引用 → 对每个被引用 key 按类别复制 18 字段模板（见 `color-design.md`）→ 微调核心色；不创建新 key、不改 key 名。
18. **背景色三件套** — 改背景必须同步 `background`/`background_secondary`/`background_gradient`（gradient 非空会覆盖 background；不需要时设为 `""`）。
19. **Block 配色字段与 section 一致** — `card_color_scheme`/`tab_color_scheme`/`color_scheme_hovered` 等含 `color_scheme` 的 block 字段必须同步（decorate-images 的 `fixColorSchemeFields()` 自动处理）。

## D. 数据结构

20. **Block settings 字段名** — 必须与 section.liquid schema `blocks[].settings[].id` 严格一致。权威映射：`scripts/theme/block-settings-schema.js`；易错对照见 `section-config-gotchas.md`。
21. **数据选择器 `section_item_type`** — 必须按 `{% schema %}` 填写，禁止凭语义猜测；查 `liquid/schema/schema-data-select-values.md` 速查表。
22. **数据选择器值从真实 API 获取** — 用户指定→直接用；未指定→调 API 取真实列表→随机选一条；禁止编造 ID；列表为空时 `id` 留 `""`。
23. **商品专辑最低标准** — 使用专辑的卡片要求专辑商品 ≥10 个且有主图；不足则 `update-collect-product` 添加或 `product-create` 创建（标题/描述与用户产品信息一致，优先相关商品）。
24. **数据选择器自动填充（decorate-images / fill-data-selects 执行）** — `product_collection/_products`→**优先按商品品类语义匹配最相关专辑**（如沙滩裙→"Women's Dresses"），无法判断才用最高 ID；`blog_collection_articles`→最高 ID 博客专辑；`product`→均匀轮询；`brand`→跳过。**🚨 手动流程（未运行 decorate-images）时，装修结束前必须运行 `node scripts/theme/fill-data-selects.js <theme_id> [--collection-id=<id>]`**；禁止在专辑选择器为空时交付。
25. **save-file-content 必须基于最新线上版本** — 每次 get→改→save 原子操作；严禁基于本地旧缓存修改后 save。

## E. 自检与交付

26. **Slider 严禁 video_slide** — 全部用 `image_slide`；模板默认有则替换。
27. **自生成图标必须透明背景（RGBA，alpha=0）** — `selfGenIcon()` 输出；不可退化为纯色背景。
28. **图片只裁剪不拉伸 + 智能主体裁剪** — 目标尺寸任一边大于原图 → 不可用（原图直出并警告），禁止放大；大图先等比缩小到 cover 再裁剪（不变形）。裁剪用边缘能量积分图的候选窗口搜索（取能量最大窗口 + 局部微调），保留人物/主体避免切头切身。PC 图与移动端图可独立（有竖版移动图优先用独立图），否则从 PC 智能裁剪；`mb_*` 字段同理。
29. **🚨 本地图片全局统一分配（用户规则 v4.3）** — 使用本地图片模式时：
    - ① **统一计算**：一次性收集所有装修卡片需要的全部图片（section + block 级），不逐卡片单独匹配；
    - ② **从大到小匹配**：按目标面积降序处理（1920×900 大横幅优先 → 650×650 中图 → 210×210 图标最后），保证大尺寸卡片优先拿到合适的大图；
    - ③ **单图优先只用一次**：每张本地图默认只匹配一个卡片；
    - ④ **缺图才允许复用（分级）**：未使用图全部匹配完仍缺图时，才从已使用图中按次数分级找——先用过 1 次的 → 再用过 2 次的 → 以此类推；尽量减少重复使用次数，禁止无谓复用。
    - ⑤ **🚨 内容相关性审查（宿主视觉能力）**：尺寸匹配只保证"能用"，不保证"内容相关"。使用当前宿主声明的图片理解能力（或用户已配置的外部视觉适配器）批量生成描述并排除不相关图片；相关判定只依据本次商品关键词。用过滤后的图集运行 `decorate-images.js --local-images=<过滤后目录>`，装修完成后再次复核已填充图片。
30. **图文叠加可读性** — slider/custom-content image_card 文字默认 `white`；主体浅色可 `black`，需逐卡片确认；装修后浏览器检查对比度。
31. **装修后自检** — `verify-theme.js`（现已含**空数据选择器检查**：featured-collection / collection-list 未选专辑会报警告）+ 浏览器逐 section 检查：配色/图片/文字/间距/**专辑商品展示**（5 次修复循环上限）。
32. **🚨 装修后必须做视觉审查（宿主交互浏览器 + 宿主视觉，任何模式）** — 无论宽松/默认/严格，**最终验收标准是"视觉好看且真实交互正常"**，不是 verify-theme.js 通过。流程：
    - ① 用宿主交互浏览器加载首页并截图；长页面按可视分区滚动截图，避免整页截图超时或固定高度产生黑色空白假象；
    - ② 用宿主声明的图片理解能力或用户已配置的外部视觉适配器审查截图（布局/间距/字体/配色/对比度/错图/空白）；
    - ③ 逐项修复宿主视觉发现的问题（遮罩、字号、配色、换图、间距），每轮修复后在交互浏览器中重新加载、截图和复查，直至通过；
    - ④ 常见必查项：卡片文字白字压亮图（加渐变遮罩）、slider 副标题与主标题重复、商品图与品类不符（摄像机错图）、商品图 404 空白、footer 菜单四栏重复、section 标题对比度、品牌素材（logo 与他牌混用）。
    - ⑤ 🚨 **文字与图片对比度铁律**：图片上文字颜色必须与图片背景差异大——文字 `white` + 深色渐变遮罩/scrim + `text-shadow`；亮色图片区域不放文字或加深遮罩；配字后必须截图复查。
    - ⑥ 🚨 **slider 指示点颜色按图片明暗**：图片深色 → 指示点纯白（`#FFF` + 橙色 active）；半透明白在深色图上不可见。
    - ⑦ 🚨 **标题颜色按背景适配（禁止全局一刀切）**：深色底（`f-color-default`）标题白字；浅色底（`f-color-scheme-*`）标题深色；改标题颜色前先确认每个 section 的 scheme + 标题渲染类名（image-with-text 是 `f-content-box__heading` 非 `f-section__heading`，模板默认 h3 白色需显式覆盖）。教训：曾全局强制 `f-section__heading` 白色导致浅色区标题看不见。
    - ⑧ 🚨 **相邻 section 背景色交替必须调间距**：深→浅→深交替时逐 section 检查 `padding_top/bottom` 协调（浅色区上下留白、深色区衔接一致），避免背景色生硬切换/贴边。
    - ⑨ 🚨 **专辑商品主图检查**：装修结束前运行 `node scripts/theme/check-product-images.js <collection_id>` 确认全部主图 URL 有效（非 404），再用宿主图片理解能力或外部视觉适配器抽查内容与商品是否匹配。
33. **卡片间距检查** — 全局 `spacing_sections`/`spacing_sections_mobile` + 局部 `padding_top/bottom`；桌面+移动端分别检查。
34. **🚨 三端响应式验收（PC/平板/手机，装修完成必做）** — 只查 PC 不算完成。流程（详见 `visual-quality.md §5`）：
    - PC：Chrome `--window-size=1600,1400` 截图；平板：`--window-size=820,1180`；手机：`--window-size=390,844`；
    - 每端截图分别用宿主图片理解能力或外部视觉适配器审查，**三端分别修复、分别在交互浏览器复查**；
    - 必查项：手机端移动图（`mb_background`/`mobile_image`）是否生效、汉堡菜单正常、无横向滚动/元素溢出、文字不截断、卡片间距 ≥24px；
    - 🚨 手机截图出现"横向滚动/元素溢出/文字被截"= 必改项，禁止带着交付。
35. **多语言翻译** — 默认不翻译；列出三种模式（不翻译/智能/强制）。收集多少条就翻译多少条，100% 不漏；HTML 标签保留原样，只翻可见文字。

## F. 文件管理

34.4 **🚨 尽量少用自定义 HTML（custom-content）实现装修卡片样式，尽量开发新装修卡片（2026-08 用户要求）** — 新区块优先开发 `sections/*.liquid` + `{% schema %}`（图片用 `image_picker`、文字用 `language_input`，后台可装修上传/填写）。不是 100% 必须全部开发新卡片，但**不要用自定义 HTML 来实现装修卡片样式**：custom-content 的图片无法在装修中上传、字段不被装修管线识别。确需用 custom-content 的场景：复杂营销布局临时兜底、复刻一次性卡片。
34.5 **🚨 限定宽度版块必须统一 max-width**（如全站 1280px）：非全宽 section 的容器宽度一致，左右边线对齐，禁止 1200/1280/1400 混用导致滚动时错位；全宽 section（hero/awards）除外。
35. **🚨 创建 JS/CSS 必须用模版文件树创建 assets 文件，禁止使用自定义代码插件（addons-scripttag）** — 主题需要的 JS/CSS 一律用 `file-content-save`（`dir_name=assets`，`file_name=xxx.js|.css`）创建，再在 section/layout 用 `{{ 'xxx.js' | asset_url | script_tag }}` / `{{ 'xxx.css' | asset_url | stylesheet_tag }}` 引入（见 api/file-content-save.md）。**禁止**用 `addons-scripttag`（自定义代码插件）添加主题 JS：该通道是全店级、不属于模版文件体系，无法随模版二次开发/zip 迁移，且内容经转义易出错。自定义代码插件只用于**添加第三方平台 JS 代码**（如第三方像素/统计/三方 SDK），**不是模版装修用途**，不用于模版功能 JS。
   - 🚨 **🚨 铁律：CSS/JS 一律不放进 section 文件内联，必须新建独立 assets 文件（2026-08 用户要求）** — 模版卡片二次开发时，**禁止在 `sections/*.liquid` 里内联大段 `<style>` / `<script>` / `{% style %}` 自定义样式与脚本**。所有自定义 CSS/JS 必须：
   - 用 `file-content-save` 创建独立文件：`assets/<card-name>.css`、`assets/<card-name>.js`（见 api/file-content-save.md；可创建新文件）；
   - 在 section.liquid 顶部/底部用 `{{ '<card-name>.css' | asset_url | stylesheet_tag }}`、`{{ '<card-name>.js' | asset_url | script_tag: defer: 'defer' }}` 引入；
   - 一个卡片对应一套 `<card-name>.css/.js`，多个卡片共用逻辑才放公用文件。
   - ✅ 唯一例外：`{% style section.id %}` 仅用于输出 **schema 变量值**（如 `{{ section.settings.padding_top }}px`、`{{ section.settings.custom_css | card_custom_css: section.id }}` 这类动态字段），不得在里面写死成段 CSS；交互 JS 一律 assets 文件。
   - 好处：CSS/JS 可独立维护、可压缩、不污染 section 源码、二次开发 diff 清晰、装修编辑不受内联代码影响。
- 🚨 **每个卡片对应独立的 js/css 文件**（assets/xxx.js、assets/xxx.css，卡片内 `asset_url | script_tag/stylesheet_tag` 或直接 `<script src>` 引用），仅多个卡片共用的逻辑才放公用文件；**禁止在 custom-content 卡片里写 JS**（见 component-development.md「真 section 优先」）。
36. **临时文件只进 `temp/`**（图片 `temp/images/`）；完成后清理；禁止写入 skill 根目录或模版以外目录。

## G. 安全与恢复（装修 + 开发通用）

37. **修改前必须快照备份** — 任何 `save-file-content` / `delete-file` 之前，先运行 `node scripts/theme/theme-snapshot.js <theme_id> --dir=<dir> --file=<file>`（或 `--all`），把将修改的文件快照到 `temp/_theme_snapshots/<theme_id>/`。修改失败可 `--restore`/`--restore-all` 还原。
38. **小步修改** — 一次只改一个文件；改完立即本地校验（`validate-file.js`）→ 保存 → 回读验证；禁止一次大范围覆盖多个文件。
39. **修改前分析影响范围** — 改 `color_schemes` 前先扫描所有引用它的文件（home.json/子页面/header-group/footer-group）；改 section 前先确认哪些页面引用该 section type（`get-add-sections` 判断可删性）。
40. **删除/还原必须二次确认** — `file-delete` 不可恢复：新文件=删除，系统文件=还原为原始内容。执行前必须向用户展示：目标文件、所在目录、属于新文件还是系统文件、影响范围，得到确认后才执行。**禁止删除核心文件**：`layout/theme.liquid`、页面专有卡片（`main-product`/`product-details-tabs`/`main-collection-page-header`/`main-collection-product-grid`）、`config/settings_schema.json`。
41. **保存前强制校验** — `.json` 文件保存前必须 `JSON.parse` 通过 + `validate-file.js` 检查（order/sections 同步、cardID 匹配）；`.liquid` 文件保存前必须 `validate-file.js` 检查标签配对/引号平衡。
42. **高风险操作确认** — 发布（影响线上）、删除、覆盖用户自定义内容（develop_tree 中的文件）、大范围重构，均需用户明确确认。
43. **中断恢复** — 长任务每完成一个阶段更新 `temp/_theme_task.json`（阶段/theme_id/文件清单/快照位置）；中断后先读该文件恢复现场，再继续。
44. **🚨 Windows 管道中文编码（防乱码铁律）** — PowerShell 5.1 的 `$OutputEncoding` 默认 `us-ascii`：任何含中文的字符串经管道传给 node（`'中文' | node ...`、heredoc `@'...'@ | node -`）时，**每个汉字都会变成 `?`**（"沙滩裙"→"???"），写入文件/API 后即永久乱码。**含中文的代码与数据一律用文件承载**：`apply_patch` 写 UTF-8 文件，或先在 node 内 `fs.writeFileSync(file, ..., 'utf8')` 再 `--data <file>`；禁止用管道/heredoc 把中文喂给 node。命名/文案类 API（rename-theme、create 等）调用后必须回读列表验证中文完好。**生成含中文的数据/文档（目录 JSON/md 等）必须 UTF-8 文件承载（`fs.writeFileSync`/`apply_patch`），生成后校验 `?`/U+FFFD 计数趋近 0**（v6.45 案例：mirox.md 5,683 个 `?`、mirox-sections.json 378 个 `?`，已重建修复）。
45. **🚨 逐子卡片检查（block 级配置铁律）** — 装修必须覆盖**每个 section 的全部子卡片（blocks）**，不能只改 section 级配置：slider 的每个 slide（title/subheading/description/背景图/按钮）、collection-list 的每个分类、icon-box 的每个图标、featured-collection 的专辑等，**逐 block 检查图片与文字是否已替换**。判定标准：`verify-theme.js` 的「模板默认文案残留」「模板默认图未替换」两项警告清零（slider 默认图 `skins.minimog.co`/`cdn.shopify.com` 等特征 URL 即视为未替换）。**子卡片配置位置**：`home.json` 的 `sections.<id>.blocks.<block_id>.settings`（不是 section 级 `settings`）。
46. **🚨 装修执行环境与细节铁律（第一次就做好）** — 详见 `lessons.md §5-6`：
    - **PowerShell 输出重定向 = UTF-16**：`cmd > file.json` 生成 UTF-16 文件导致 node 解析崩。JSON 一律由 node `writeFileSync(..., 'utf8')` 写，禁止 PowerShell `>` 重定向；
    - **含复杂逻辑一律用脚本文件**：内联 `node -e "..."` 在 PowerShell 下转义易崩（`||`/引号/正则），用 `apply_patch` 写 `temp_xxx.js` 再执行；
    - **CSS 类名必须验证**：写选择器前先 `--dump-dom` 确认真实渲染类名（实测 `f-slide__content` 非 `content-wrap`、`f-dot` 非 `swiper-pagination-bullet`、image-with-text 标题是 `f-content-box__heading`），类名速查表见 `visual-quality.md §1.5`；
    - **Chrome 截图**：先清残留进程；`--screenshot` 只截视口高度（非全页）；固定高度超页面出黑边假象；动画帧截图会误判文字不可见（用 `--virtual-time-budget` + 等待 + 对比无动画区）；
    - **修复后必须复查相邻区域**：防止"修 A 坏 B"（实测全局强制白字标题导致浅色区标题看不见）。
49. **🚨 模版缓存隔离铁律（防串台）** — 模版文件缓存（进程内 + 磁盘快照 `temp/_theme_cache/`）的 key **必须同时含 shop_id 和 theme_id**：
    - **shop_id** 从 init 数据获取（唯一标识店铺），**theme_id** 标识店铺内模版；key = `shop_id/theme_id/dir/file`；
    - 同一店铺切换不同模版 → theme_id 不同 → 缓存隔离，不串台；
    - 更换店铺装修其他店铺模版 → shop_id 不同 → 缓存隔离，不串台；
    - **磁盘快照只缓存 is_system=true 的系统模版文件**；二次开发文件（develop_tree 含）与用户新建文件（is_system=false）不入缓存，强制走 API；判断"是否二次开发"一律用 develop_tree（一次 file-tree），不读 is_system；
    - **ALWAYS_FRESH 名单**（home.json/product.json/collection.json/settings_data.json）不走任何缓存，强制实时；
    - save 后必须 invalidate（清进程缓存 + 删磁盘快照），禁止读旧数据。
48. **🚨 模版文件分层缓存（API 效率优化）** — 模版文件通过 API 获取慢（250-400ms/次），一次装修串行 10+ 次 ≈ 4-6s。用 `scripts/base/file-cache.js` 分层缓存（详见 `workflow.md §6.6`）：
    - **L1 打包 schemas**（`docs/theme/schemas/{identity}/*.json`，0ms）优先用于 section 字段定义/图片尺寸——**前提是文件未被二次开发**（develop_tree 不含）；
    - **L2 file-tree**（一次 API）判断哪些文件被二次开发（develop_tree）→ 仅被开发的文件走 API；
    - **L3 进程内缓存**：脚本内重复读取同一文件只调一次 API（已接入 decorate-images / verify-theme / translate-text / theme-edit）；
    - **L4 API 实时**：被二次开发的文件 + 大 JSON（home.json/product.json/collection.json/settings_data.json 在 `ALWAYS_FRESH` 名单强制实时）；
    - 🚨 **save 后必须失效缓存**：`save-file-content` 成功 → `fileCache.invalidate(themeId, dir, file)`（decorate-images 已自动处理），禁止读旧缓存；
    - 装修前可运行 `node scripts/theme/check-schemas-vs-api.js <theme_id>` 判断哪些 section 可信（本地 schemas）、哪些需 API。
47. **🚨 模版文件获取铁律（skill 打包分发）** — skill 会打包给其他用户，**其他用户本地没有模版源码目录**（本地 addons 模版源码仅存在于开发机）：
    - **运行时（装修/开发）禁止直接读取本地模版源码**；模版文件一律通过 API 获取：
      - 文件树：`docs/theme/api/file-tree.md`（`theme-liquid/get-file-tree`）
      - 文件内容：`docs/theme/api/file-content-get.md`（`theme-liquid/get-file-content`）
    - **section schema（字段定义/图片尺寸）优先读 skill 打包的 `docs/theme/schemas/{identity}/*.json`**（已随 skill 分发，无需 API），API 获取完整 `.liquid` 用于二次开发/深度分析；
    - `WAI_MAO_YA_THEME_SECTIONS` 环境变量**仅限 skill 维护者在开发机重建 schemas 时使用**，其他用户不需要也不应使用；
    - 本地参考目录（开发机 addons 源码等）**仅作为当前会话的开发参考，禁止写入 skill 数据**（如 extract 结果必须进 `docs/theme/schemas/` 而非引用本地路径）。

## H. 二次开发/复刻实战沉淀（2026-08 BLUETTI 1081 多轮提炼）

> 与 `common-issues.md` 配套：本节约束写入 rules，现象→答案速查在 common-issues.md，轮次细节在 lessons.md §6.19-6.22。
> 💡 **新卡片开发总纲**：开发任何自研 section 必须按 [`component-development.md`](component-development.md) 流程执行，**收尾必须过 §7.5 质量门禁（12 项）**；本节 50-64 为门禁背后的铁律依据，现象→答案速查在 common-issues.md，轮次细节在 lessons.md §6.18-6.33。

50. **🚨 自研 section 必须加 sectionblock 包装器兜底（装修后台不显示的铁律）** — 凡用 `{% sectionblock %}` 且父容器是 grid/flex 的 section，CSS 必须写 `容器 > [class^="section_block_id_"] { display: contents; }`。实际编辑器 iframe（带 `oseid`/`template_type=home`）会给每个 block 外包 `<div class="section_block_id_xxx">`（display:block），无兜底则卡片高度塌陷为 0、后台装修不显示。**新 section 必须在真实后台编辑器验证一次**；iframe 不附加渲染凭证。完整前台效果另用生成器签名地址核对 active/key，两项不能互相替代。
51. **🚨 凡经 `card_custom_css` 过滤器的字段禁止用 `@media` 包裹规则** — footer/自研 section 的 `custom_css` 经 `| card_custom_css: section.id` 处理后，`@media` 会被错误前缀化为 `.section_id_xxx @media ...`（无效语法）整块丢弃。关键布局规则写顶层；桌面/移动差异放独立 assets CSS。
52. **🚨 数据选择器绑定 id 用 s_id，不用数据库主键** — footer_bottom_menu 等 `link_list` 类绑定：`section_item_param.id` 填菜单 API 返回的 `s_id`（如菜单 770 的 s_id=22），不是 id=770；`section_item_data` 保持 `""`（服务端按 s_id 拉取）。绑定前查 API 返回字段。
53. **🚨 新 section 完整落地五件套（缺一不可）** — ① `assets/<type>.css`（独立文件，铁律）；② `sections/<type>.liquid`（schema + data-key + sectionblock + 包装器兜底）；③ `templates/home.json` 注册（替换位置 + 删旧 section）；④ `docs/theme/schemas/{identity}/<type>.json`（装修管线识别字段，否则图片/文案不自动填充）；⑤ 普通预览 + 装修 URL（oseid）双验证。
54. **🚨 新 section 每个可编辑字段必须加 data-key** — 卡片级 `data-key="settings.xxx"`，子卡片级 `data-key="blocks.{{ block_key }}.xxx"`，包住显示值外层标签；textarea 也要 + `| language`。缺失时后台改配置 → 预览空白（实测 awards 描述）。
55. **🚨 多行文本用 `\n` + `white-space: pre-line`，不要写 HTML `<br>`** — 富文本字段输出会被转义成字面量。
56. **🚨 从原站 DOM 提取 SVG 图标必须覆盖全部元素类型** — `path / polygon / ellipse / circle / rect / polyline / line` 逐个 matchAll 抓取重建；只抓 path/polygon 会漏人物头部等（实测 Refer 图标）。
57. **🚨 宿主视觉与数值断言交叉验证** — Cookie 遮挡、深灰小字、lazy 图未加载、像素级对齐可能造成视觉判断偏差。截图前处理 fixed 遮挡条；对齐/间距/对比度用 Playwright/CDP 的 `getBoundingClientRect`/`getComputedStyle` 数值断言，图片用 `img.complete && naturalWidth>0` 判断，并与宿主视觉审查结果交叉验证。
58. **素材复用优先原站拼接图裁剪** — 原站"一张宽图"常含多个视觉单元（左/右上/右下）。需要独立素材时：下载 → 按比例裁剪（左 2/3 宽、右上下各 1/3 高一半）→ 上传 waimaoya（image_name 必须带扩展名）→ 回填 CDN URL。
59. **grid 多行布局必须数值断言底边对齐** — 左大图+右两小图：右侧小图用横向长方形比例（如 aspect-ratio:2.13/1）使右列总高=左图高；不要用正方形比例（会导致左图下方留白）。用 getBoundingClientRect 断言左右 bottom 一致。
60. **🚨🚨 铁律：开发/复刻自研 section 前，必须先精读 `docs/theme/liquid/check-mode.md`** — 该文档定义装修检查模式三件套（`data-section-id` + `{% sectionblock %}` + `data-key`）与联动机制。**不读就开发 = 后台装修点不到卡片/编辑文字不联动/内容消失**（实测 awards 因漏读导致编辑联动失效，根因见 lessons.md §6.30）。
61. **🚨🚨 自研 section 装修联动三件套缺一不可**：① section 标签 `data-section-id="{{ section.id }}"`；② blocks 循环必须用 `{% sectionblock block_key %}` 包裹；③ **每个可编辑字段**显示值外层标签加 `data-key`（卡片级 `settings.xxx`、子卡片级 `blocks.{{ block_key }}.xxx`，textarea 也加 + `| language`）。缺 data-key 不影响保存但无即时联动；缺 sectionblock 则后台点不到子卡片。
62. **🚨🚨 自研 section 禁止"初始隐藏 + 一次性 JS 初始化"的动画类**（如自定义 `bb-reveal`：CSS `opacity:0` + 页面加载时 JS 加 `is-in`）。装修后台编辑字段失焦后 `iframeGetDataFn` 会用服务端新 HTML `replaceWith` 整个 section，新 DOM 无 `is-in` 且初始化 JS 不会重跑 → 内容永远隐藏、联动失效。如需滚动动画用系统机制 `f-scroll-trigger animate--{{ animation_effect }}`（系统卡片 press/collection-tabs/product-tabs/slider 均如此）。
63. **🚨 新 section 装修联动验证必做（不能只看完整商城预览）**：在实际后台编辑器 iframe 下，用页面全局 `api.get` 调 `/api/init/get-section-html` 取重新渲染 HTML，确认**不含隐藏内容的类**（bb-reveal 等）且替换后内容 opacity=1；同时验证三件套存在。此项验证字段联动，不向 iframe 附加渲染凭证；完整前台页面另行生成新签名地址验收。
64. **🚨🚨 铁律：任何依赖 JS 的轮播/横向滚动/动态宽度卡片，必须先用纯 CSS 铺好初始布局（无 JS 也好看）** — Swiper 等 JS 未加载/未初始化时（服务端首渲染、慢网、JS 禁用），slide 必须有默认宽度与列数（PC/平板/手机断点），容器 `overflow:hidden`，图片高度固定或 aspect-ratio。JS 只做增强（拖动/自动播放），不做布局底线。**新卡片开发验证必做**：CDP `Emulation.setScriptExecutionDisabled(true)` 后三端截图/测量确认布局正常（见 lessons.md §6.32）。
67. **🚨🚨 swiper/横向滚动卡片禁止用 {% sectionblock %} 包裹 slide** — swiper-wrapper（或横向滚动 track）的直接子元素必须带 `.swiper-slide`（或对应 slide 类）；`{% sectionblock %}` 装修模式下会外包 `<div class="section_block_id_xxx">` 破坏结构，导致 swiper 不初始化、卡片不显示（普通预览正常，实测 bluetti-blog 1081）。与系统卡片 slider/press 一致：直接输出 `<a class="swiper-slide" data-index="{{ forloop.index0 }}">`，装修联动靠 `data-section-id` + `data-key` + `data-index`。sectionblock 仅用于 grid/flex 普通布局（配 `> [class^="section_block_id_"] { display: contents; }` 兜底）。新轮播卡片写完必须用装修 URL（oseid）验证 wrapper 直接子元素结构。
65. **🚨 覆盖 footer/section custom_css（经 card_custom_css）必须用 :root body 前缀（特异性 ≥0,3,1）** — footer-group.json custom_css 顶层规则经 | card_custom_css: section.id 后变成 .section_id_footer-xxx .f-footer--middle .f-footer--block-custom_text（0,3,0）。独立 assets CSS 要覆盖它，body 前缀（0,2,1）和 html body（0,2,2）都不够，必须 `:root body` 前缀（0,3,1）或更高 + !important。实测 1081 手机端 footer 6 列 65px 挤在一起的根因。
69. **🚨🚨 页头（header）卡片子卡片铁律：只允许添加"顶部栏"子卡片** — 装修卡片"页头"（header-group 下 type=header 的 section）可添加的子卡片（blocks）仅限 `topbar`（顶部栏）；**一律禁止添加巨型菜单类子卡片**：`banner`（横幅）、`product-list`（产品列表）、`collection-list`（专辑）、`bloglist`（博客文章）、`custom_html`（自定义HTML）。原因（实测教训）：header 里加 banner 巨型菜单子卡片会导致"鼠标悬停菜单弹出大图"等不合常理的导航行为，且这些子卡片依赖菜单数据、装修易出问题。适用于**模版装修与模版二次开发**两种场景：装修时不要新增此类子卡片；已有模板中若存在，按用户要求移除或在导航配置中停用，不得保留产生大图弹层。页头功能通过 header section 顶层 settings（logo、菜单选择器、搜索、购物车等）实现，不需要巨型菜单子卡片。**应用模版后必须净化**：应用示例模版后必须执行 `scripts/theme/sanitize-header-blocks.js` 清理 header 中非 topbar 子卡片并回读验证（示例模版 watch 等自带 banner 巨型菜单，未净化会导致悬停弹出大图）。70. **🚨 图片块文本颜色铁律** — 装修卡片图片块（幻灯片/图片幻灯片等）必须显式设置 `text_color`/`text_position`，并按已填充图片明暗自适应（深图→白字、浅图→黑字），禁止默认与背景相近导致文字看不清（decorate-images.js 已内置自适应，装修后 QA 校验）。71. **🚨 装修图相关性铁律** — 装修使用的采集/下载图片必须经 AI 识图确认与网站行业相关，不相关须替换；未配置 AI 视觉时输出"待人工核对"清单（`scripts/theme/verify-images.js`），不阻断装修但交付前须确认。72. **建站上下文隔离与续跑** — 新构建与旧任务隔离，但继续当前任务不清空工作区；合理既有对象和同范围有效结果允许核实后复用。仅用户确实要求新构建时用 `reset-build-context.js --new-build --reason=<授权出处>` 将旧工作区归档到会话temp，不默认删除。状态/依赖/模块范围以 docs/workflows/site-builder/orchestration.md 为准；不把旧店铺上下文、旧批准或上次模板选择未经核实套给新店。73. **🚨 sitemap 禁止手动生成铁律** — 智能建站过程**禁止调用 `addons-sitemap/generate`**（系统会自动生成 sitemap）；仅用 `addons-sitemap/get-sitemap-info` 校验，`is_exist=false` 为异步生成中，稍后重查，勿误判失败。74. **建站产物保留** — temp不进ZIP，验收后保留研究、方案、回读、QA和恢复证据；cleanup-build --auto为不删除文件的兼容检查，不能清理失败/待资料任务。新任务需要隔离时显式归档。80. **🚨🚨 商品缺图 = 商品数据异常铁律（v6.11）** — 正常商品必然有图片；建站流程发现商品无图（product.image 为空）时，**视为商品数据异常**：禁止用采集图/场景图占位回填商品图（site-assets 只记录缺图清单 productMissingImages，不生成占位图），执行阶段标记缺图清单并提示商家补充商品图，验收时缺图项不静默通过。
79. **动态菜单布局铁律（v4.16）** — 按 [navigation-layout](./navigation-layout.md) 计算一级可用宽度、实际字体与文字行框、二/三级面板容量和触控行为；5/6项只是历史预估，不是充分条件。禁止用两行一级菜单解决溢出；先缩短标签、语义分组、低优先级下沉和合理断点。修复后回读与PC/平板/手机真实展开复验。

80. **🚨🚨 图标来源铁律（v6.11）** — 装修图标（小图 ≤200×200）来源顺序固定：**Iconify（三方图标库）→ AI 生图（image-ai-config 已配置时）→ 本地图（--local-images）**；仍无则跳过并记录"缺图"（不阻断，沿用 --allow-empty-images 语义）。**严禁自生成几何图形占位**（圆/圆角矩形/菱形/三角/六边形等单色图形，已从 decorate-images.js 移除）；不得新增网络抓图兜底（维持 v4.6 禁抓图规则）。**保留模板原图也必须本地化（v6.101）**：当 Iconify/AI/本地图均无合适结果而决定保留模板自带图片时，必须先把该图下载到本地（SVG 用 `@resvg/resvg-js` 转 PNG），经 `base-image/upload` 上传到店铺本地存储后使用返回的本地路径；**禁止直接引用三方域名图片**（如 `外部素材域名` / `cdn.shopify.com`）；装修后运行 `node scripts/theme/relocate-remote-images.js <theme_id>` 全量扫描并迁移残留三方图（image 对象 src / `image_by_url` / `custom_css` 的 `url(...)`）。装修后 verify-theme 会检测疑似几何占位图标（单色+单连通块+无镂空+高填充率），--strict 下不合格 exit 2；存量几何图标（PNG+WebP）用 `scripts/theme/cleanup-geometric-icons.js --apply` 清理（默认 dry-run）。
78. **🚨🚨 模版文字不参与数据 / 禁止写死内容铁律（v6.9）** — 初始数据只有两类：**商品数据**与**用户提交的数据**（用户 brief、用户提供的品牌/文案等）；**模版/示例自带的文字不是数据源，也不是兜底**。① skill 脚本**禁止内置行业/品类文案与默认品牌**作为填充内容（fill-text 不得再出现 Fashion Collection/Tote Bags/Crossbody/“premium materials”话术/LUICCI 等写死文案）；② 填充内容必须源自客户数据：品牌仅当用户提供才使用（未提供则不用），标题/卖点/评价等无客户数据时**留空由 AI 按建站内容填写**，不得用通用话术凑数；③ 模版自带示例文字必须被替换或清空，verify-theme 的兜底清扫只清空示例文案、不臆造行业/品牌内容；④ 交付预览前抓取渲染 HTML，逐区确认文案与客户建站内容一致。
77. **🚨🚨 装修文案行业相关性铁律（v6.8）** — fill-text 内置文案为**通用兜底**（曾含 Fashion Collection/Tote Bags/Crossbody/LUICCI 等通用时尚/箱包文案），**装修完成后必须逐区检查首页文案与当前行业相关**：slider/rich-text/lookbook/collection-image-showcase/collection-list/icon-box/newsletter 等区块一律按行业+品牌重写，禁止残留示例品类词（bags/dresses/electronics 等）与默认品牌 LUICCI；theme-new 必须把 `--brand` 透传给内部 verify --fix（fill 品牌优先用传入 brand）；verify-theme 示例词库覆盖上述通用词并在 fix 时兜底清扫；**交付预览前必须抓取渲染 HTML 抽查行业关键词**（如假发站抽查 "human hair / lace front / wig"），发现无关文案视为未完成。
76. **渲染预览检查**：通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。
86. **🚨🚨 全量覆盖类更新接口必须传完整字段铁律（v6.12.5）** — `blog-article/update`（及同类"全量覆盖"更新接口）**必须传完整字段**：先 `blog-article/info` 获取完整数据 → 修改后提交，`title` 必传，且 `body_html` / `summary_html` / `meta_title` / `meta_keywords` / `meta_description` / `collection_ids` / `image` / `width` / `height` / `ratio` / `is_published` 等原有字段都要带上；**禁止只传部分字段**（实测：只传 title+collection_ids+is_published 会清空 body_html 等全部字段，导致博客文章页只剩标题无正文）。博客创建/更新规范见 [blog-content](../workflows/site-builder/blog-content.md)。
85. **🚨🚨 专辑页商品列表统一配置铁律（v6.12.4）** — 智能建站·模版装修中，商品专辑页（`templates/collection.json` 及全部 `collection.<key>.json` 的 `main-collection-product-grid` 区块）必须配置：**网格每行 4 个产品（`settings.grid_columns = "4"`）**、**筛选器位置=画布外边栏（`settings.sidebar = "fixed"`）**（配套 `filters_type=storefront_filters`、`grid_layout=grid`）；装修完成后**必须回读全部 collection 布局文件校验这两个值**，并抓取任一专辑页验证渲染出 `f-cols-4` 网格与筛选器侧栏（f-sidebar/f-collection-filters）；v6.38 另要求：产品列表不得保留 `banner_promotion`（促销广告）子块，集合横幅（main-collection-page-header）按保守方案三件套：**方案1 `color_scheme`=全局主体配色方案 `default_color_scheme`（方案N=color_schemes 列表第 N 个，禁纯黑 dark，禁写不存在的 key；随全局一致）** + `image_position=top` + `layout=inside`，统一由 `node scripts/theme/check-collection-layout.js <theme_id>` 回读全部布局文件校验（rules #101）；未达标视为装修未完成。
84. **🚨🚨 新模版装修必须保存 config/settings_data.json 铁律（v6.12.3）** — 模版装修（含智能建站中的模版装修）对**新创建的模版**进行装修时，**必须保存一次模版文件 `config/settings_data.json`**：即使不做任何修改，也要先获取（`theme-liquid/get-file-content`）该文件内容，再执行一次保存（`theme-liquid/save-file-content`，file_content 为纯 JSON 字符串）。目的：确保全局配置文件被显式写入模版、随发布生效（实测：未显式保存时全局配置可能未发布/丢失，导致正式域名首页数据区块渲染为空，而预览 URL 正常）；保存后用 theme-file 回读验证，再发布。
83. **🚨🚨 全局配置发布与正式域名复验铁律（v6.12.2）** — 模版装修对 `config/settings_data.json`（全局配置）与 `templates/*.json` 的修改，**发布后必须确认「全局配置」已随发布生效**（部分平台需在后台单独应用/发布全局配置；实测：全局配置未发布时，正式域名（无 preview_theme_id）首页 featured-collection/热销/博客等数据区块渲染为空商品占位列，而预览 URL 因走实时渲染显示正常，极易误判）。**发布验收必须抓取正式域名首页 HTML（不带 preview_theme_id）**，校验 featured-collection `.f-product-card`、博客 `.f-article-card` 等数据区块非空；预览 URL 正常 ≠ 正式域名正常。
82. **GMC 网站内容与真实结构化数据** — 智能建站按 [gmc-readiness](../workflows/site-builder/gmc-readiness.md) 核对 Google 官方要求和商家资料，业务信息覆盖与页面数量分开，不统一要求1500词；缺资料保留待办，不虚构交期/退货/身份。结构化数据优先平台原有合法类型并和可见事实一致，不重复注入，不默认把商家声明为 Manufacturer；结构化数据和页面齐全都不保证GMC审核通过。
81. **🚨🚨 采集图片总量上限与分类保留铁律（v6.12）** — 深度采集图片全站合计**硬上限 500 张**（`--max-total-images=500`，可关闭）：homepage/hero-banner/carousel/blog_cover **全保留（过少不删）**，其余分类（section-banner/custom_page/blog_content 等）按质量（宽高≥阈值、真实 jpg/png/webp 格式、无大面积透明/纯白底）排序删减至合计 ≤500；删除文件移入各站 `rejected/` 并同步 image_catalog.json（可审计、不物理删除）；采集完成确认环节必须展示 collected 目录**绝对路径** + 分类统计 + 缩减后总数。
75. **🚨 云存储配置前置提示铁律（建站第一步）** — 建站最开始检查店铺类型与云存储：云存储插件存在且为本地/未配置云引擎（storage_type=2 + engine=local 或空）时，**最前面着重提示用户配置云存储**（推荐 Cloudflare R2/S3；存储宜建站最开始配置，后续迁移麻烦）；用户坚持本地存储则记录 plan.md（storage=local，用户确认）并继续；托管存储（storage_type=1）无需提示；插件不存在则跳过。68. **🚨 图片来源铁律（v5.1 修订）：默认优先级 用户指定网址采集 > 本地文件夹 > AI 生图 > 无图；采集计划确认的 image_mode 优先** — ① 用户提供网址时，优先用 `collect-site-images.js` 采集该网站视觉素材（仅限用户确认的参考网站且用户在采集计划确认中选定 website_download 模式；分类输出 `temp/site-builder/collected/`，流程见 [domain-collection](../workflows/site-builder/domain-collection.md)）；② 其次本地图片文件夹；③ 再次 AI 生图（可选配置：初始安装/装修时仅提示，不强制提交）；④ 都无 → **模版装修跳过图片生成**（不报错、不中断），文案/配色/专辑绑定等其余流程照常完成。**禁止自动网络搜索抓图**：`fetch-site-images.js` 行业站抓图已废弃，仅当用户逐字明确要求"去某行业站找图"且书面确认测试/占位用途时才可执行。采集/抓取图片均仅作测试/占位，交付提示上线前替换为自有或授权图片。**案例采集（--cases）**：仅限用户明确提供的网址及 Agent 按种子扩展的相似站；**不采集商品页/分类页**（product/category/collection/cart/checkout 排除）；产出每站 site-case.json + 行业 case-library.json 供建站参考（规范见 [case-collection](../workflows/site-builder/case-collection.md)）。 **域名发现**（候选站搜索/探测）属建站分析，允许执行，但不涉及图片下载；图片下载仅限用户确认的参考网站且用户选定 website_download。 **Unsplash/Pexels 显式例外**：博客封面在采集/本地/AI 图均无合适图时，可降级使用 Unsplash/Pexels 免费商用图库（不视为"自动网络搜索抓图"）。
66. **🚨 footer 装修 custom_css 禁止写断点相关（@media / 移动端宽度），断点差异一律进独立 assets CSS** — footer 手机端官方行为是手风琴折叠单列（.f-accordion--item-content max-height:0，点击展开），与 bluettipower 原站 <details>/<summary> 折叠一致。顶层 width:16.6666% !important 会锁死移动端列宽。桌面 6 列用顶层规则，手机单列/平板 2 列写进 assets CSS 的 @media（:root body 前缀）。验证必须手机 390 / 平板 768 / 桌面 1280 三端数值断言。
87. **真实三端质量闭环（v4.16）** — 独立装修/建站共同执行 [responsive-qa](./responsive-qa.md)：真实浏览器加载、PC/平板/手机、导航各层/联系动作/文字/间距/图片/控制台/网络/安全交互与视觉复核；失败修复后重新验证，skipped/未运行不得算通过。非拉丁字符是合法内容，语言以店铺默认设置与AI语义检查为准。Hero对比由真实测量评估，不以“白字/有遮罩”冒充数值通过。

> **v4.10.1 冲突说明**：上方 #87 中关于“无头 Chrome 可作为最终实测”“视觉排查建议性/可静默跳过”的旧描述已废止。最终验收一律执行 #111/#113 的宿主交互浏览器 + 显式视觉能力硬门禁。

88. **🚨🚨 图片规格铁律（v6.15，333.txt）** — 智能建站/模版装修的图片必须符合规格：① 专辑页 Banner：PC 最小宽 1400px 且 w/h∈(2,3)（默认 2.5→1400×560），手机最小高 600px 且 h/w∈(1,2)（默认 1.25→480×600）；② 专辑列表卡：跟随卡片配置比例（smartlight=4/3，用户确认不强制 2-3）；③ 博客封面：宽 1200-1400px 且 w/h∈(1.35,2)（默认 16/9→1280×720），每篇必有封面（来源=已有封面或采集库 blog_cover/blog_content/hero-banner/section-banner）；④ 商品卡 `pcard_image_ratio`：抽样 10 个商品主图——API 有真实宽高（>10）→ original；无宽高 → 下载实测取平均选最近预设（1/1 3/4 4/3 16/9 9/16 2/1 1/2，禁止 original）。⑤ 图片来源：专辑=首商品首图、博客=原封面，用智能扩展画布（`extend-canvas.py`：背景同色/主色填充、复杂背景模糊填充、等比例 contain 不裁剪、商品主体永不被切）。**背景填充铁律（v6.30.1）**：背景色必须取「最外 1-2px 边框 + 边缘条带的容差众数（`//4` 桶内真实均值代表色）」，禁止用边缘均值或 16 级粗桶（纯白背景会被填成 240 灰，实测椅图）；`apply-image-spec.js` 缓存 key 含算法版本盐，脚本升级后旧缓存自动失效。⑥ 编排：`apply-image-spec.js` 生成+上传+回填（collection image/image_h5、home 列表卡 item_image、blog-article 全量更新），缓存 `temp/site-builder/img-spec/cache.json`。规范见 [image-spec](../workflows/site-builder/image-spec.md)。
89. **🚨🚨 首页装修卡片间距规范化铁律（v6.16）** — 首页内容卡片（存在 padding_top/padding_bottom 配置项）按邻居规则设置上下内边距：① 上邻视觉卡不可设置（或无上邻/上邻为 header）→ padding_top=75；② 下邻视觉卡不可设置 → padding_bottom=100；③ 上邻可设置 → padding_top=50；④ 下邻可设置 → padding_bottom=50；⑤ 最后一个视觉卡 → padding_bottom=100。同时移除被规范化卡片的 `section__flush-top/section__flush-bottom`（会覆盖 padding）。执行 `scripts/theme/normalize-section-padding.js <theme_id>`，校验 `theme-spacing-check.js <theme_id> --rule=neighbor`；最终以浏览器实测为准（qa-rendered-visual 间距硬门禁：相邻卡片渲染间距 <60px 判过窄、>220px 判过松，配合截图视觉复核微调）。
90. **🚨🚨 顶部/底部菜单分流与 footer 双菜单树铁律（v6.17）** — ① 顶部一级菜单受 #79 上限约束（logo-center ≤5 / logo-left ≤6），当规划一级项超限或过挤时，将**页面类型子项**（url_type 6：About/FAQ/Contact/Policies 等，及 Blog）移入底部 footer，Header 只保留 Home + 产品专辑等核心项。② Footer 采用 **2 个「菜单」类型子卡片绑定 2 个 footer 菜单树**：Shop（Home + 专辑 + Blog，系统尾部 s_id=2）与 Support（页面链接，自定义菜单树 s_id=3）；两树子项**不重复**、子菜单标题与子项语义相关（Support 只放 FAQ/Contact/Policies 类）。③ **菜单选择器绑定机制（以示例 JSON 与实测渲染为准）**：Header `sections/header-group.json` 的 `main_menu` 与 Footer `footer-group.json` 的 `type=menu` 子卡片**结构相同**——`section_item_param.id` = **菜单树 s_id**（Header=1、Footer 系统=2、自定义=3…）、`editId` = **菜单 DB id**（Footer=774/775；Header 允许空）、`section_item_data` 留空（渲染端按 id 实时解析；填数组/字符串不渲染）。示例：footer `{id:2,editId:774}`、header `{id:1,editId:""}`。执行 `scripts/builder/apply-footer-menus.js <theme_id>` 并运行 `scripts/theme/check-menu-binding.js <theme_id>` 硬检查；文字描述若与示例相左一律以示例 JSON 为准。④ **名称编码**：卡片/子卡片 `name.text` 与 `lang_params.*` 一律 UTF-8 写入，禁止经 PowerShell/Node stdin 管道直传中文（会变 "?" 乱码），用 `scripts/theme/check-name-encoding.js <theme_id>` 校验。
92. **🚨 商品数门禁（v6.28）** — 智能建站开始必须先检测店铺商品数（collect-site-data.js 内置）：`product/list` 拉取结果 <1（无商品）→ **拒绝执行建站**，提示用户"先给店铺导入商品，再开发智能建站"（exit 2）；`--allow-empty` 仅测试/特殊场景逃生。商品数 ≥1 才继续后续采集/装修流程。
93. **内容策略按真实业务与商品生成** — 按 shopType 与实际交易/经营角色分流，页面依 [custom-pages](../workflows/site-builder/custom-pages.md) 动态选择；取消固定 B2C 8 页/B2B 7 页、强制工厂/认证和 B2B 标题禁词。买家问题先筛选再分配自定义页/首页，主题一致多布局、商品参考生图、真实信任资料和相关内链一起验收。博客继续按 [content-strategy](../workflows/site-builder/content-strategy.md) 选题。check-content-strategy.js 调用页面计划 final 检查，待资料/未验收不得伪报完成。
94. **🚨 对话内全自动触发铁律（v6.33）** — 智能建站环境检查（商品数/多语言/云存储）时向用户提示：「后续将有多个步骤需要您确认；如果您不想自己确认，请在对话框回复『后续步骤自行计算即可，不需确认』」。用户回复该短语（或等价表述：`不需要确认`/`不用确认`/`自动执行`/`自行计算确认执行即可` 等，AI 判定为授权全自动即触发）→ 本次建站 plan.md 记录 `确认模式=全自动（用户对话触发）`，后续所有确认点（采集计划确认 1.7、方案预览确认 3、精细确认 7 阶段、装修两段式、插件确认）自动计算执行，不再请求用户确认；仍输出进度与 QA 报告。**发布上线除外**：按 rules #6.2 仍需用户明确说「发布」（用户额外说明"发布也自动执行"时按新指令执行）。用户后续说"这一步先确认一下"即恢复该步骤人工确认。触发为会话级，每次建站重新提示（#72）。

91. **🚨🚨 商品属性过滤体系铁律（v6.18，444/555.txt；v4.15 差异合并+color 判定）** — 智能建站标配步骤（默认执行，数据不足跳过并标注）：① 商品数据就绪后运行 `build-attribute-master.js`（AI 草稿 + 机械校验：每属性值 ≤20、属性覆盖商品 ≥2、值 ≤1 删除；维度按行业动态生成，禁止写死；**v6.31 三铁律：属性建议最多先归纳4个有效维度，真实不足按已支持参数调整，不编造维度、与专辑高度重合的属性自动丢弃（值集与专辑名严格匹配率≥50%，如 Tent Type）、颜色属性统一命名 Color（禁止沿用上次建站 Finish Color 等变体）**）→ ② 核实已有tag与本轮差异、默认保留商家tag → ③ `build-tag-plan.js`（tag 必须来自属性总表、**非规格 tag 每商品 ≤10 且优先 ≤6**、相关性硬约束、按 权重降序+覆盖升序 贪心均匀；**规格属性 options 参与：规格名映射现有总表属性、规格值归一化匹配（Galvanised Silver→Silver 等）、未命中且覆盖≥2 的规格值自动扩展总表（Seaweed/Chrome 等，tag 一律小写）、规格 tag 不计入 ≤10/≤6 限制但自身 ≤8 个**、productattr 多值合并去重，输出 tag-plan.json；**商品 tag 一律首字母大写（v6.34 sentence case，如 Coyote brown / Grey）**——属性名/属性值/商品附加属性/侧栏 filter 全部首字母大写；tag 记录因平台强制小写，前台展示（侧栏、附加属性）以 sentence-case 文案为准）→ ④ `apply-product-attributes.js <theme_id>`（开启 prodattr status=1、创建/复用属性值与 tag、按 tag-plan 全量回填 tags+productattr_info；默认合并旧tag，旧属性清理另做明确授权的精确任务；外部修改先回读比较，不直接重跑覆盖）→ ④·5 **大类拆分与汇总商品属性表（v6.35/36/37）**：`define-categories.js` 按一级菜单划分大类（≤5，产物 categories.json，含各大类 productIds）→ ①③④ 逐类（--category=<key>）→ `verify-master-values.js`（v6.37：各大类 0 商品值剔除）→ `merge-attribute-masters.js`（v6.37：各大类总表合并为汇总商品属性表 attribute-master.merged.json）→ `build-tag-plan.js --master=attribute-master.merged.json`（基于汇总表统一打 tag，输出 tag-plan.json）→ `apply-product-attributes.js <theme_id>`（v6.37 合并模式：基于汇总表创建/复用 prodattr 属性子项与 tag，逐商品 product/update 回填 tags+productattr_info，跨大类商品自动含各大类属性值；回填各大类 master itemId/tagId）→ `sync-collection-templates.js <theme_id>` 创建/同步各 `collection.<key>.json` 布局（add-template-file 复制生成，rules #95）→ ⑤ `apply-collection-filters.js <theme_id> --category=<key>` 逐类重建本大类专辑侧栏 filter（**每大类一个模板文件（首类 collection.json，其余 collection.<key>.json），filter 计数优先按合并 tag-plan 按本大类商品集统计，禁止跨类覆盖**；0 商品值删除、每属性值 ≤15、单值不显示；**颜色属性（Color）color 判定（v6.34）：Color 属性必须以色块显示（design_filtergroup=color）**——内置色表 + product_colors 自动补齐全部颜色 hex（coyote brown/ranger green/od green/multicam 等），design=color 且 filter 块置 block_order 首位；**先写入目标主题 collection.json 的 color design → 在预览验证；仅获得发布授权后发布并复验正式域名**（修复"验证先于写入导致假回退"）；仅当确实无法解析且 ≥2 色才兜底 default。条件成立（master 含 Color + collection.json 存在 design_filtergroup=color）→ 自动开启 collvariantimage 三项（status/variant_image_status/url_image_status=1）并回读；filtergroup.id=属性 tag id）→ ⑥ `enable-collvariantimage.js <theme_id>`（v6.22）：属性总表含颜色类属性且 collection.json 有 `design_filtergroup=color` filter 块时，必须开启插件「专辑规格主图」三项（addons-collvariantimage/set：status=1、url_image_status=1、variant_image_status=1）并回读验证；条件不成立跳过记录。→ ⑦ **多语言翻译（v6.26）**：存在 language 插件且 `get-shop-languages` 返回 >1 语言时，AI 生成 `attribute-translations.json`，apply-product-attributes 回填 prodattr 属性/子项 `languages`（attr-create/attr-update/items-save-all/items-save），apply-collection-filters 回填 filter `title.lang_params`（不含基础语言）与 `filtergroup[].lang_params`（含基础语言）；语言以 get-shop-languages 实际返回为准；翻译缺失跳过不阻断。→ **⑧ Brand 品牌来源铁律（v6.27）**：Brand 属性值必须来自商品 `vendor` 字段（或用户明确品牌清单），禁止从标题/描述/规格/采集素材臆造；无 vendor 不建 Brand 属性/不打 tag/不写 productattr；build-attribute-master 后运行 `verify-brand-source.js <theme_id>` 交叉校验，不一致/无 vendor 自动剔除并写回 master。→ ⑧ 浏览器实测：点击侧栏属性值 → URL 出现 `filter_tag[]=<tagId>` → 商品列表正确过滤且数量下降 >0（checkbox display:none，需点击勾选框图标区域或用 URL 直测）。验收：prodattr 开启、tags/productattr_info 回读一致、filter 无 0 商品值、专辑页实测通过、cn/ko 语言下 filter 与商品附加属性显示翻译。

95. **🚨🚨 大类专辑模板文件创建与同步铁律（v6.35/v6.36）** — 智能建站按大类拆分属性过滤时，每个大类一个专辑模板文件：首类 `templates/collection.json`（template_type=collection），其余 `templates/collection.<key>.json`（如 collection.backpacks.json / collection.sleep.json / collection.camp-gear.json）。① **创建**：新增模板文件必须使用 [增加 template 页面文件](./api/add-template-file.md)（`theme-liquid/add-template-file`：source_file_name=collection、target_name=<key>），**禁止用 save-file-content 直接创建 templates 文件**（该接口只保存已存在文件；同名已存在时 add-template-file 会用源文件覆盖，同步前必须先判断存在性；模板名冲突时自动换 `collection.<key>-cat.json` 等未占用名）。② **绑定**：专辑通过 `product-collection/update` 的 `template_type` 绑定布局（值如 `collection.backpacks`，不带 .json；可选值见 [模板 layout 布局列表](../shop-info/template_types.md)）；一级大类与全部子孙专辑绑定同一布局值，共用本大类侧栏过滤。⚠️ 绑定必须由 `sync-collection-templates.js` 实际执行 `product-collection/update` 并回读校验（v6.38 修复文档-脚本落差）；**update 为整表覆盖接口，绑定须回传 info 全字段、仅改 template_type**（v6.38.1 事故：曾清空 body_html/meta/图片，已恢复）；**一级大类仅指顶部菜单挂载商品专辑（url_type=2）的一级菜单，挂载自定义页面等忽略**（B2B 下改为：一级大类 = Products 分组内的专辑子项，分类根不变，见 #107）。③ **同步（用户铁律）**：模板文件创建后，后续对 `templates/collection.json` 的任何修改（装修、配置、filter 重建等）**必须同步到所有 `collection.<key>.json`**——运行 `node scripts/builder/sync-collection-templates.js <theme_id>`（以 base 覆盖非 filter 部分、保留各布局自己的 filter 块），禁止只修改 collection.json；验收时回读各布局文件确认非 filter 部分一致、filter 块为各大类专属。
96. **🚨🚨 汇总商品属性表与统一打标铁律（v6.37）** — 各大类属性总表独立（分析/tag/过滤按大类），但 **tag 与商品附加属性统一基于「汇总商品属性表」生成**：① 合并：`merge-attribute-masters.js` 将全部 attribute-master.<key>.json 按属性名精确合并、值文本精确并集去重，产出 attribute-master.merged.json；② 打标：`build-tag-plan.js --master=attribute-master.merged.json` 生成合并 tag-plan（tag-plan.json），`apply-product-attributes.js <theme_id>` 合并模式基于汇总表创建/复用 prodattr 属性与子项、确保 tag，逐商品 product/update 回填 tags+productattr_info（商品跨大类时自动含各大类属性值，去重由汇总表合并保证）；③ **死值铁律（v6.37.1 口径）**：`verify-master-values.js` 在 build-tag-plan 前逐大类删除「本大类商品集无商品实际携带该 tag」的值（按合并 tag-plan 计数，无 tag-plan 回退 assignment），防止侧栏点击过滤为空；规格扩展值（options 自动扩展）由 apply 合并模式回填同步进对应大类总表，保证侧栏可过滤；
④ **翻译键精确一致铁律**：attribute-translations.json 的键必须与汇总表/各大类 master 属性名与值精确一致（sentence-case）、全量 cn/ko，`check-translations.js` 缺失/漂移 exit 2。

97. **🚨🚨 研究先行铁律（v6.37.2）** — 智能建站创建**任何专辑/菜单/大类**之前，必须先完成参考站研究（阶段 1.5 域名发现 → 1.7 采集计划 → 1.8 深度采集 → 分析），专辑/菜单结构须综合参考站采集结果（聚合菜单）生成；**全自动模式不豁免研究步骤**（全自动只豁免确认点）。机械门禁：`node scripts/builder/check-research-ready.js`（要求 cases/case-library.json 或 candidate-sites+collected structure/analysis ≥3 站）在专辑创建/define-categories 前必须通过；未通过先执行研究，或显式 `--allow-skip`/`--allow-no-research` 逃生并必须在 plan.md 记录"跳过参考站研究，原因"。实际教训（2026-08-14）：跳过采集直接创建专辑，违背流程顺序。

## 装修 vs 开发：核心差异


| 维度 | 装修（theme.md） | 二次开发（dev.md） |
|------|----------------|------------------|
| 结构 | ❌ 结构不动，只换配色/文字/图片 | ✅ 可改结构/代码 |
| 入口 | `theme.md` | `dev.md` |
| 匹配 sample | ✅ 必须匹配 | ❌ 不匹配，直接读线上模版 |
| 校验重点 | 文案/图片/配色 | Liquid 语法 / JSON 结构 / 影响范围 |

98. **🚨 装修输出稳定性铁律（v6.30.3）** — 模板装修（theme-new/decorate/QA）必须保证视觉输出稳定不"翻车"：
    - **Hero/Slider ?? 1:1 ?????**????? slider ??????**???**??2:1??? extend-canvas/apply-image-spec ??? 1400?560 ?? Banner??slideshow_height **?? large?650px?? 40-50% ???**???? adapt ? 1:1 ??????????? medium?450px??????????? 2026-08-14 ??????1:1 ?????? hero ?????????????????????CTA ?????????? f-button--primary?hero ?? f-button--white ??????????? section ?? link/secondary/primary?
    - **拼贴类卡片（banner-with-slider / lookbook）默认不启用**：这些 section 用商品图拼贴极易"乱"（无网格、尺度不一、浮窗错位）；智能建站首页默认用 slider→product-tabs→collection-list→blog→testimonials→gallery 的规整结构，需用户明确要求才加拼贴卡。
    - **Footer 菜单必须用 menu 块正确绑定**：sections/footer-group.json 的菜单块 menu.section_item_param 必须 id=菜单树s_id（字符串） + editId=菜单 DB id + section_item_data 留空；且菜单块**必须加入 block_order**（只写 blocks 不写 block_order 不会渲染，实际教训 2026-08-14）。Shop 用系统 Footer menu（s_id=2）、Support 用自定义 Footer Support（s_id=3），子项类型校验见 apply-footer-menus.js。
    - **视觉硬门禁（v6.30.2）**：qa-rendered-visual.js 的视觉检验为硬门禁（工具不可用/超时/critical 问题 → exit 2），不再"失败自动跳过、仅建议"；截图前滚动触发懒加载，移动视口同步移动 UA；布局检测在滚动后执行与截图一致。

100. **🚨🚨 正文禁 H1 铁律（v6.30.5）** — 智能建站的自定义页面与博客文章正文**一律禁止使用 `<h1>`**：页面/模板已渲染页面标题（H1），正文再写 H1 会造成重复标题、破坏语义层级。正文标题从 `<h2>` 起（H2 章节 → H3 小节，FAQ 用 H3，禁止跳级）。生成后校验：读取正文 `body_html`，首个标题标签必须为 `<h2>`；`count-words.js` 词数口径不变。
101. **🚨🚨 专辑布局统一与 template_type 绑定铁律（v6.38）** — ① 智能建站大类拆分后，每个大类的全部专辑必须绑定实际布局文件（首类 `collection`，其余 `collection.<key>`，含 `-cat` 冲突后缀），由 `sync-collection-templates.js` 调用 `product-collection/update` 保存并回读 `info` 断言（绑定为整表覆盖，须回传 info 全字段）；② 全部 collection 布局（`collection.json` + `collection.<key>.json`）统一：`main-collection-product-grid` 无 `banner_promotion`、`sidebar=fixed`、`grid_columns=4`；`main-collection-page-header` 用保守方案 `image_position=top` + `layout=inside`；③ 验收运行 `node scripts/theme/check-collection-layout.js <theme_id>`（布局断言 + 乱码扫描 + template_type 回读）全绿；④ 一级大类仅指顶部菜单挂载商品专辑（url_type=2）的一级菜单，挂载自定义页面等忽略（B2B 下改为：一级大类 = Products 分组内的专辑子项，分类根不变，见 #107）。
105. **🚨🚨 自定义 CSS 谨慎铁律（v6.49）** — 向主题全局 `custom_css` 或 section 添加自定义 CSS 时，**必须评估是否影响网站原有功能**（下拉/巨幕菜单、弹层、浮层、粘性头、轮播等）。**禁止用 `overflow:hidden` 等 hack 压制导航溢出检查**——会裁剪下拉/巨幕菜单导致子菜单弹不出；导航溢出应通过缩短菜单标签、减少一级菜单项或调整 header_design 解决。新增全局 CSS 后必须回归：顶部菜单悬停下拉正常弹出、弹层可开合；QA 的 menu-hover 检查（qa-rendered-visual 桌面视口）为硬门禁。
106. **🚨🚨 顶部透明与首页文字颜色联动铁律（v6.51）** — 页头"顶部透明"（`transparent_on_top`）一般不建议开启（默认关闭）。若开启：装修完成后必须**浏览器检查首页第一个装修卡片**（hero/slider/custom-content/image-banner 等）首屏背景明暗——背景亮度 <128（与 check-collection-layout 的 hexLuminance 口径一致）→ 页头"文字颜色（仅首页有效）"（`transparent_text_color`）设**白色**（rgba(255,255,255,1)）；背景亮度 ≥128 → 设**黑色**（如 rgba(28,30,27,1)），保证对比；logo/菜单文字同步。QA：`qa-rendered-visual.js` 的 transparent-header 检查为硬门禁，不匹配 exit 2。

107. **🚨🚨 B2B 顶部菜单 Products 分组铁律（v6.59）** — 智能建站 shopType=20（B2B）时，顶部一级菜单必须含「Products」分组项（url_type=2 链接到代表专辑或全部商品入口），全部一级专辑（一级大类）作为其二级子项；**Products 分组下只允许商品专辑（url_type=2），禁止放入自定义页面/博客等其他链接类型**；**禁止把一级专辑直接平铺为顶部一级菜单**；B2C 维持 logo-center ≤5 / logo-left ≤6（#79）。一级大类定义在 B2B 下为 Products 分组内的专辑子项（分类根不变，仅菜单层级为第 2 级，修订 #95/#101）。设计在 framework 菜单设计阶段落实；机械门禁：`check-menu-binding.js <theme_id>`（B2B 结构断言，阶段 4/6 与验收必跑，违者 exit 2）。

108. **🚨🚨 装修图片 webp 与压缩铁律（v6.60）** — 智能建站/模版装修中，采集、本地、AI、商品来源图片在回填模板/专辑横幅/博客封面前必须转为 webp 并按 workflow-img.md 压缩目标压缩（≥1600px ≈200KB、1000-1600px ≈100KB、<1000px ≤100KB）；禁止直接上传未压缩 png/jpg 大图；仅 ≤200×200 图标或必需透明场景可保留 png。参考 imagetowebp 插件与 apply-image-spec 输出（PNG/WebP(82)）。机械门禁：`check-image-spec.js`（webp 格式断言 + ≥1600px 体积 ≤200KB+50% 容差，阶段 5/6 与验收必跑，违者 exit 2）。

109. **🚨🚨 Footer 菜单渲染铁律（v6.62）** — 页脚双菜单（Shop/Support）的 type=menu 子卡片必须写入 footer `block_order`（Liquid 按 block_order 渲染，未写入则不显示），并由三层保障：① 生成 `apply-footer-menus.js` 创建菜单块时同步追加 block_order（去重保序）；② 结构门禁 `check-menu-binding.js`（阶段 5/6 硬门禁）断言每个 footer 菜单块 id 在 block_order 中且 ≥2 个；③ 渲染门禁 `render-check-expr.js`（check-rendered-layout / qa-rendered-visual 共用）断言 footer 容器内 collection/page/blog 链接 ≥2，违者 exit 2。

110. **🚨🚨 Contact 系统页铁律（v6.63）** — 站点联系入口一律使用系统 `/contacts` 页（菜单 `url_type=9`、`url_value=/contacts`）；**禁止新建自定义 contact 页面并挂到菜单**（url_type=6 → /pages/...）；自定义页面清单不包含 Contact（系统页替代）。门禁：`check-menu-binding.js`（阶段 5/6 硬门禁）断言 Header 树中名称匹配 Contact/联系我们/Contact Us 的项必须 url_type=9 且 url_value=/contacts，违者 exit 2。

111. **🚨🚨 博客正文完整性铁律（v6.64）** — 博客文章任何字段更新（封面/格式/标题等）必须先 `blog-article/info` 读取，再**全量字段回传 update**（body_html/summary_html/meta/image/collection_ids/is_published 等），禁止部分字段覆盖（rules #86 适用于博客）；已发布文章正文 ≥500 英文词、摘要与 meta 非空。门禁：`check-content-strategy.js`（阶段 4/6 硬门禁）遍历博客文章断言正文/词数/摘要/meta，违者 exit 2。

113. **🚨🚨 图片源硬门禁铁律（v6.66）** — 无 AI 生图 Key 且无本地图片文件夹时，采集计划 `image_mode` **禁止 skip**，必须 `website_download`（用研究链 Top-N 参考站采集图）；进入框架/装修前，采集图/AI 图/本地图三源至少其一可用（`node scripts/builder/check-image-source.js --phase=ready`），违者 exit 2。唯一例外：用户显式确认无图建站（对话确认并在 plan.md 记录「无图建站=用户确认」）。采集图仅测试/占位，正式上线前替换为自有/授权内容。门禁已登记 preflight 阶段 1/3/5/6。

114. **🚨🚨 商品专辑描述格式铁律（v6.67）** — 专辑页生成「标题 + 描述」；描述 `body_html` **仅允许 `<div>`/`<p>` 段落标签**，剥离标签后文字长度 ≤500，禁止 ul/li/h2/h3/span/a 等其他标签，且非空。创建/更新专辑前用 `scripts/collection/description-rule.js` 校验通过再提交；验收门禁 `check-collection-layout.js`（阶段 5/6）遍历全部专辑断言，违者 exit 2。

115. **🚨🚨 首页配图多样性铁律（v6.68）** — 首页（home.json）非图标配图（宽高均 ≥300）**全页唯一**，同一张图不得出现 >1 次；图片来源优先级：参考站采集图 > 店铺商品图池 > AI 生图；采集图仅测试/占位，正式上线前替换为自有/授权内容。门禁：`check-image-variety.js <theme_id>`（阶段 5/6 与验收必跑），重复即 exit 2。

116. **🚨🚨 AI 图片前台来源文案铁律** — AI 生成/编辑图片不得在商城标题、正文、图注、`alt`、`title`、`aria-label`、Meta、JSON-LD、模板字段或图片水印中写 `AI-generated`、`AI 生成图片/插图` 等来源说明；非装饰图片的 `alt` 仍须按默认语言客观描述主体/功能，纯装饰图才可留空。模型、prompt、参考图/hash、生成和审核回执只保存在 Skill 外部 temp，不得删除内部 provenance 来过门禁。工厂/车间/证书/检测/团队/客户案例等信任证据只能用已核验真实材料，AI 图不得靠去标签后冒充实拍。公共 API 写入和最终三端 DOM 由 `public-image-copy-policy.js` / `check-delivery-review.js` 阻断，视觉审核另查像素水印；完整边界见 [public-ai-image-copy](./public-ai-image-copy.md)。

117. **渲染预览检查**：通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

## v4.16 公共装修执行约束

[workflow](./workflow.md)是独立装修与建站内嵌装修的共用总纲。[workflow-img](./workflow-img.md)覆盖旧的“首商品原图扩图/样例安全回退/跳过即可完成/只处理大图WebP/无条件删除缓存”；正式装修图真实、商品参考AI再生、所有新使用图片真WebP并保真压缩，体积不是损坏画质的理由。[navigation-layout](./navigation-layout.md)允许在已批准自适配范围先复用、再系统增卡、必要时自研并核验；批准布局可作为parity基准，不用旧样例容量阻止合理承载。[responsive-qa](./responsive-qa.md)禁止未验证算通过；缺业务资料按建站delivery-resilience记录后继续，不伪造内容。

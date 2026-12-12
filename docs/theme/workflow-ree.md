# 网站复刻（Reverse Engineering & Development）

> 🚨 **进入本流程前必须先完成"复刻模式确认"（二阶段门禁）**：用户提供目标站时，**禁止直接开始开发**。先按 [`workflow-copy.md`](workflow-copy.md) 第一阶段确认模式（风格复刻 / 高度复刻 / 像素级复刻）并输出方案，用户确认后才执行。
> 模式分流：
> - **风格复刻** → 走 `theme.md`（调整主题变量/CSS/配置，不开发新卡片）
> - **高度复刻**（70-90%）→ 复用现有卡片 + 按优先级二开（见 `workflow-copy.md` 模式二）
> - **像素级复刻**（95-99%，默认 1:1）→ 继续本文件 10 步流程


> 🎯 输入目标站 URL → 输出"在 waimaoya 店铺复刻该站样式的新模版"。
> 🎯 **1:1 是默认终极目标（fidelity_goal=1:1）**：蓝图阶段每个区块就以视觉 1:1 为规划线，任何近似都必须显式降级并经用户逐区块批准；只有用户明确要求时才整体降级为 approximate/style。
> 🟢 **适用范围：仅限用户自有站点**（无版权风险）。抓取/复刻第三方站点内容被禁止。
> ⛔ **图片素材（v4.5 修订）**：默认禁止网络抓图。图片一律用 AI 生图或本地文件夹；无来源时**跳过图片生成**（不报错、不中断），交付时提示可后续补图。AI 生图模型为可选配置：仅提示、不强制提交。仅当用户逐字明确要求"去某行业站找图"且书面确认测试/占位用途时，才允许 `fetch-site-images.js` 仅抓取图片素材用于占位，且必须 qwen 过滤 + 交付前提示替换；不得抓取第三方布局/代码/品牌元素。
> 📐 核心：**Design Interpretation Layer**——DOM 是视觉切片，Liquid Theme 是语义组件，中间必须经过蓝图语义转换，生成器不做猜测。

## 入口分流

- 装修（改文案/图片/配色）→ [`theme.md`](../theme.md)
- 二次开发（改代码/新组件）→ [`dev.md`](dev.md)
- **本流程**：整站样式复刻（URL → 新模版）→ 本文件

## 工具链

| 阶段 | 工具 | 文档 |
|---|---|---|
| 分析 | `ree-analyze.js <url>`（抓取+分类评分+设计系统+组件切片） | `ree-analyzer.md` |
| 蓝图 | `ree-blueprint-check.js`（校验）+ `theme-blueprint-schema.json` | `ree-blueprint.md` |
| 生成 | `ree-generate.js <theme_id> <blueprint.json>`（approved 门禁） | `ree-architecture.md` |
| QA | `ree-qa.js`（DOM+Lighthouse+截图）+ `ree-interaction.js`（交互动效/对比度 CDP 断言） | `ree-qa.md` |
| 模式库 | `pattern-library.md`（purpose→section 配方 + 转化） | 本目录 |

## 工作流（10 步）

1. **Analyze Website**：`ree-analyze.js <url> --out=<analysis.json>`（DOM 抓取 + 区块切片 + 图片清单）
   - 🚨 **同时产出视觉证据**：为每个候选区块保存原站截图切片 + 视觉特征摘要（布局/装饰/配色/动效），写入 `evidence/` 目录——这是蓝图 visual_spec 与评审对照的来源
2. **Identify Website Type**：分析 JSON 的 classification（加权评分百分比 + hybrid）→ 决定模版：b2b 主导 → `new_default_theme_b2b`，其余 → `new_default_theme`
3. **Extract Design System**：从分析 JSON 的 design 提取品牌色/字体（Google Fonts→Font URL）/间距/圆角 → 落地 settings_data color_schemes + settings_schema
4. **Extract Components**：按分析 JSON 的 components/切片清单核对目标站区块（结合截图人工补充分析器提取不到的语义）；**每个区块确认原站截图证据后**才进入蓝图
5. **Design Interpretation（核心）**：AI 逐区块语义解读 → 生成 **Theme Blueprint JSON（draft）**（meta.fidelity_goal + 每区块 type/**fidelity**/**visual_spec**/evidence/purpose/source/content_map/config/interaction，规范见 ree-blueprint.md）。**1:1 契约三件套，每个区块必填**：
   - `fidelity`：match（现成 section 可 1:1）/ approximate（允许偏差）/ custom_required（现有 section 无法 1:1 → 必须 __new__ 或 custom-content）
   - `visual_spec`：layout（原站布局结构）/ style / assets / behavior / **acceptance（该区块 1:1 验收点清单）**；approximate 还要写 accepted_deviation（可接受偏差清单）
   - `evidence`：原站截图/selector 引用，评审时对照
6. **Blueprint Review（视觉保真评审，硬门禁）**：
   - 机器校验：`ree-blueprint-check.js`（fidelity_goal/visual_spec/fidelity 一致性/custom_required 必须 __new__ 或 custom-content）
   - **用户/架构师视觉保真评审**：逐区块出示「原站截图证据 + visual_spec + fidelity 判定 + 偏差清单」，确认"像不像"而不只是"映射对不对"；**fidelity_goal=1:1 时，approximate 区块必须逐区块批准，custom_required 区块必须展示新组件设计规格（dev_spec）后才 approved**
   - 全部确认 → status=approved（= 视觉保真承诺，不只是语义映射确认）
7. **Generate Sections**：`ree-generate.js <theme_id> <blueprint.json> --analysis=<analysis.json>`（approved 才执行；`__new__` 类型按 component-development.md 新开发）
   - **JS/CSS 资源**：需要自定义 JS/CSS（动效/全局样式）时，用 `file-content-save` 创建 `assets/<name>.js|css`（dir_name=assets），在 section/layout 引入：`{{ "<name>.js" | asset_url | script_tag }}` / `{{ "<name>.css" | asset_url | stylesheet_tag }}`；**不要依赖 snippet 预置 hook 或 scripttag 插件注入**（实测不可靠）
8. **Add Schema Settings**：所有内容进 schema（零硬编码），design system 落配置
9. **QA（四层，缺一不可）**：
   - 结构层：`ree-qa.js`（DOM/Lighthouse）
   - 视觉层：**先 CDP 量页面总高 → 按蓝图逐区块截图**（不是固定 y 截 5 张）→ qwen 逐区块对比（≤5 轮，每区块独立验收）
   - **交互动效层（必做）**：`ree-interaction.js` 用 CDP 断言——header 滚动收起/展开、轮播可拖动+自动播放、scroll-reveal 触发、hover 效果、mega menu（逐项对应蓝图 interaction 字段）
   - **对比度数值断言**：CDP 取 computed style 计算文字前景/背景 WCAG 对比度 ≥4.5:1（浅底深字、深底白字），禁止只靠 qwen 肉眼判断
10. **Optimize Conversion**：按站点类型应用 pattern-library.md 转化配方（B2C：CTA/信任/评价/优惠；B2B：询价/认证/案例/下载）

## 渲染预览

通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

## 硬门禁与安全

- 蓝图 status 非 approved → 生成器拒绝（`ree-blueprint-check --require-approved`）
- `content_map.mode=manual` 且未填 → 生成跳过并告警，**不猜测填充**
- **保真门禁**：fidelity=custom_required 未声明 __new__/custom-content → 校验器拒绝 approved
- **目标门禁**：meta.fidelity_goal 必填；fidelity_goal=1:1 时 approximate 区块必须带 accepted_deviation 且经用户逐区块批准
- **1:1 完成线**：fidelity_goal=1:1 且存在未实现 custom_required（__new__）区块时，生成器只输出已完成部分 + 待开发清单，**不视为交付完成**
- **图片对应门禁**：content_map 图片字段必须带 from（源站具体选择器+序号），禁止按图片清单顺序猜图
- 图片下载仅允许自有站域；不支持格式（svg 等）自动跳过
- 反爬/抓取失败 → 降级：请用户提供截图 + 页面清单，按截图人工分析
- 只复刻核心页面（首页/商品/专辑/关于/联系），其余按需扩展

## 复刻验收

- 结构层：h1 唯一、section 数与蓝图一致、无横向溢出、verify-theme/spacing/plugins 全绿
- 性能层：Lighthouse Performance ≥60 / SEO ≥90 / Accessibility ≥90 / Best Practices ≥90
- 视觉层：PC/平板/手机三端 qwen **逐区块**对比通过，且**每个区块对照其 visual_spec.acceptance 清单逐项打勾**（不是"整体差不多"）；**每个区块 fidelity 达标**（match=视觉 1:1；approximate=偏差在 accepted_deviation 范围内且已批准；custom_required=已按 __new__ 实现）
- **交互动效层**：蓝图中声明的 interaction 逐项 CDP 断言通过（header 收起/轮播拖动/自动播放/scroll-reveal/hover/mega menu）
- **对比度**：所有文字前景/背景 WCAG 对比度 ≥4.5:1（数值断言，非 qwen 肉眼）
- 内容全部后台可编辑、多语言结构就绪

## 复刻实战要点（v6.29，吸收 birox 用户反馈）

- **参考图逐项核对**：PC/移动端参考图分开看，逐项对照布局/文字位置/间距，不凭整体印象；
- **编辑器预览不执行 JS**：动效类（jarallax/swiper/dialog-video）以正常预览页为准验收，编辑器单卡片预览看不到属正常；
- **合并卡片以用户指定基准为准**：如"合到服务风格"就以该卡片为基准，不自行换基准；
- **改动范围严格限定**：用户点名"只改某 class"时只动指定范围；
- **新增卡片默认值**：每个字段有默认值（含默认配色方案），未配色时给合理底色；
- **无图不渲染占位**：未配置图片不输出图片/占位图；视频播放按钮仅配置了视频链接才渲染；
- **约定先读**：开发/复刻前读 `section-dev-conventions.md` 与 `common-issues.md` §6.5-6.12。

> 公共验收以 [responsive-qa](./responsive-qa.md) 为准；下述字号/间距是设计起点不是跨语言硬阈值。使用宿主已声明视觉能力，不绑定qwen。Cookie/插件遮挡同样属于待修问题，不能默认接受。

# 装修视觉质量标准（Visual Quality Standard）

> 目标：**第一次装修就达到高质量**——图片背景与文字配色协调、字号合适、图文间距舒服、卡片间距均衡，且 PC/平板/手机三端都好看。
> 与 `rules.md §32-33`、`lessons.md`、`workflow-img.md` 配合使用。装修时**先按本节定基线，再执行，最后三端验收**。

## 1. 图片背景与文字配色（对比度优先）

### 1.1 选图原则
- 深色图优先用于放文字（白字天然可读）；浅色/亮图尽量不放文字或需强遮罩。
- 同卡片多图风格统一（色调/明暗一致），禁止白底图与深色渲染图混排。
- 商品图底色调与模版底色协调（深色模版 → 深色/透明底产品图）。

### 1.2 文字颜色决策表
| 图片背景 | 文字颜色 | 必配遮罩/投影 |
|----------|---------|--------------|
| 深色（夜景/暗场景） | `white` | 轻投影 `text-shadow` |
| 中等（混合明暗） | `white` | 深色渐变 scrim（`linear-gradient`）+ 投影 |
| 浅色（天空/沙滩/亮墙） | `white` | **强渐变遮罩**（上下暗角）或改 `black` |
| 纯色背景（产品图） | 按 scheme | 不需遮罩，但标题必须与背景对比 |

### 1.3 遮罩模板（CSS）
```css
/* 图片卡片上下渐变遮罩（白字可读） */
.f-image-card__content {
  background: linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.30) 50%, rgba(0,0,0,0.05) 100%) !important;
}
/* slider 左侧 scrim（左对齐文字） */
.f-slider .f-slide__content-wrap {
  background: linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.32) 48%, transparent 78%) !important;
}
/* 文字投影 */
.f-slide__title, .f-slide__description, .f-slide__subtitle,
.f-image-card__heading, .f-image-card__subheading {
  text-shadow: 0 2px 10px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.6);
}
```

### 1.4 标题颜色按背景适配
- 深色底 section（`f-color-default`）：标题白字。
- 浅色底 section（`f-color-scheme-*`）：标题用该 scheme 的 `heading_text`（深色）。
- 🚨 禁止全局强制一种标题颜色（教训：曾全局 `f-section__heading{color:#FFF!important}` 导致浅色区标题看不见）。
- 改标题颜色前先确认该 section 实际 scheme 类 + 标题渲染类名（image-with-text 是 `f-content-box__heading`，非 `f-section__heading`）。

### 1.5 装修卡片 CSS 类名速查（写选择器前先查，勿凭记忆）

| 目标 | 实际渲染类名 | 说明 |
|------|-------------|------|
| slider 文字容器 | `.f-slide__content` | 不是 `content-wrap`；加遮罩/padding 用它 |
| slider 指示点 | `.f-dot` / `.f-dot--active` | 不是 `swiper-pagination-bullet`；纯白 `#FFF` + 橙 active |
| image-card 文字容器 | `.f-image-card__content` | 渐变遮罩加这里 |
| image-with-text 标题 | `.f-content-box__heading` | 不是 `f-section__heading` |
| section 通用标题 | `.f-section__heading` | collection-list 等区块标题 |
| 深色 scheme 容器 | `.f-color-default` | 深色底选择器前缀 |
| 浅色 scheme 容器 | `.f-color-scheme-<hash>` | 浅色底选择器前缀（如 `scheme-7967ade5...`） |

> ⚠️ 每次写自定义 CSS 前先 `--dump-dom` 抓页面验证真实类名（lessons.md §5.4），否则选择器不生效白改。

## 2. 文字大小规范（层级清晰）

| 层级 | 场景 | 推荐 |
|------|------|------|
| 主标题 | slider 大标题 | `h1` / `text_size: large`（约 40-56px） |
| 区块标题 | section heading | `h2-h3`（约 24-32px） |
| 副标题/眉题 | slider subheading | `h5` + 主题色（如橙 `#FFB066`） |
| 卡片标题 | image_card / icon-box | `h3` 约 20-24px |
| 描述文字 | 正文 | 14-16px，`text_size: medium`（不用 small） |
| 按钮 | CTA | 14-16px，与正文协调 |

⚠️ 教训：卡片 `text_size: small` 小字压图几乎不可读 → 统一 `medium`。

## 3. 图片与文字间距

- 文字内容区 padding：卡片 `18-25px`，slider 文字区 `40-44px`（避免文字贴边）。
- 文字与图片边缘至少留 1 个字符宽度；文字块不压到图片主体（人物/产品）。
- `content_position`：图片主体在中央/上部时文字放 `bottom_left`；纯背景图可 `left middle`。
- 按钮与标题间距 ≥12px（`margin-top`）。

## 4. 装修卡片之间间距（节奏统一）

- 相邻 section 间距节奏：**大区块 100px，小区块 60-80px**，全局保持一致（`padding_top/bottom`）。
- 🚨 **背景色交替处必须检查**：深→浅→深交替时，浅色区上下留白一致（≥100px），深色区衔接留白相同，禁止生硬切换/贴边。
- slider 与下方卡片区：上方留白 60-100px（实测 20px 太挤）。
- 移动端间距：卡片堆叠后间距 ≥24px（`spacing_sections_mobile` / `item_gap_mobile`）。

## 5. 三端响应式检查（PC / 平板 / 手机）— 验收必做

> 🚨 **只查 PC 不算完成**。装修完成后必须三端截图 + 宿主视觉 审查。

### 5.1 三端视口
| 端 | 视口宽度 | Chrome window-size |
|----|---------|-------------------|
| PC | ≥1280 | `1600,1400` |
| 平板 | 768-1024 | `820,1180`（iPad 竖屏） |
| 手机 | ≤480 | `390,844`（iPhone 12/14） |

### 5.2 三端检查命令
```bash
# 自动生成三个视口各自的新签名地址，并核对真实页面标记
node scripts/theme/qa-rendered-visual.js <theme_id>
# 真实交互 Chrome 每次导航/重新验收前另行生成，不复用脚本此前的地址
node scripts/theme/preview-url.js --path=/ --theme-id=<theme_id>
```
每次导航核对实际页面 `active` 与当前 key。每张截图用宿主原生视觉审查（提示词见下），**三个端分别审查、分别修复、用新地址复查**；脚本截图不能替代真实交互 Chrome 验收。统一必检宽度为 1440/768/390，额外设备尺寸可按实际需求补测。

### 5.3 三端必查项
| 检查项 | PC | 平板 | 手机 |
|--------|----|------|------|
| 导航/logo/搜索/图标 | 一行排布、对齐 | 是否换行/折叠正常 | 汉堡菜单是否正常、图标不重叠 |
| slider | 大图清晰、文字对比 | 高度自适应、文字不截断 | **移动端背景图（mb_background）是否生效**、文字大小合适 |
| 卡片网格 | 3-4 列 | 2 列 | 1 列、间距 ≥24px |
| 图片 | 无裁切主体 | 同上 | 移动端图（mobile_image）是否替换 |
| 文字 | 全部可读 | 无截断 | 无横向滚动、字号可读 |
| 间距 | 节奏统一 | 同上 | 卡片间不拥挤 |
| 数据选择器 | 商品正常 | 同上 | 同上 |

### 5.4 三端 宿主视觉 审查提示词
```
电商首页在{PC/平板/手机}视口下的截图，审查：
1) 导航/菜单是否正常（手机是否汉堡菜单、图标是否重叠）；
2) slider 图片与文字是否适配该端（手机是否用移动端图、文字不截断、对比度好）；
3) 卡片/商品网格列数是否合理、间距是否均匀；
4) 文字是否全部可读、有无横向滚动、有无元素重叠/错位；
5) 其他明显问题。逐条列出。
```

### 5.5 移动端专项
- 检查 `mb_background` / `mobile_image` / `mb_image` 是否都已填充（decorate-images 自动处理，但要验证生效）。
- 移动端文字：字号不宜过小（≥14px），按钮可点击区域 ≥44px。
- 移动端间距：`spacing_sections_mobile`、`item_gap_mobile`、`use_scroll_mobile`（横向滑动卡片）按需设置。
- 手机截图出现"横向滚动/元素溢出" = 必改项。

### 5.6 三端验证陷阱（实测教训）
- 🚨 **Swiper slider 手机端 slide 宽度 bug**：本模板 Swiper 用 `slidesPerView:1` + fade 时，手机端 slide 被计算为图片宽度（实测 390px 视口 → slide 485px），**CSS `!important` 无法覆盖 Swiper 的 inline width**（JS 设置），导致文字容器超出视口、右侧截断。
  - 已生效的缓解方案：① `slideshow_height` 从 `adapt` 改为 `medium`（减少 aspect 计算）；② 手机端 CSS 用 `vw` 固定文字容器宽度 + 文字 `overflow-wrap:break-word`；③ **缩短 slider 描述文字**（简洁短句，手机端完整显示）。
  - 根因是模板级（slideshow.js 是系统编译资源，develop_tree 修改不生效），装修层面用上述 ③ 最可靠。
- 🚨 **截图动画假象**：Chrome headless 截图可能捕捉到 Swiper fade/淡入动画中间帧，导致"文字半透明/不可见/深色空块"误判。**验证前先确认是动画帧还是真实缺陷**（可对比下方无动画区块，或用更长 `--virtual-time-budget` + 等待重截）。
- 手机端悬浮件（Recently Viewed / WISHLIST / 心形）会遮挡文字：移动端 CSS 隐藏（`display:none`），避免盖住内容。
- Cookie横幅在窄屏截断同样需要记录，按授权配置/样式修复并复验。

## 6. 首次装修质量清单（First-Pass Checklist）

装修开始前先过一遍，执行时逐项落实：

### 配色基线
- [ ] 深/浅背景交替节奏明确（哪几个 section 用浅色、哪几个深色）
- [ ] 每个 section 的标题颜色与背景对比（深底白字/浅底深字）

### 图片基线
- [ ] 本地图先 宿主视觉 描述，排除内容不相关
- [ ] 深色图放文字、浅色图加强遮罩或不用
- [ ] 商品主图抽查（check-product-images.js）：无错图、无 404
- [ ] 图标类用 iconify 透明底主题色（不用产品图压深底）

### 文字基线
- [ ] slider 副标题与主标题不重复
- [ ] 卡片文字 `white` + 遮罩 + 投影（或浅底深字）
- [ ] 字号层级：主标题 large / 区块 h2-h3 / 描述 medium
- [ ] 图文间距 ≥18px、按钮与标题 ≥12px

### 间距基线
- [ ] 大区块 100px、小区块 60-80px 节奏统一
- [ ] 背景色交替处上下留白一致
- [ ] 移动端卡片间距 ≥24px

### 三端验收
- [ ] PC 截图 + 宿主视觉 审查通过
- [ ] 平板截图 + 宿主视觉 审查通过
- [ ] 手机截图 + 宿主视觉 审查通过（移动端图生效、无横向滚动）
- [ ] verify-theme.js 全绿 + check-product-images 通过

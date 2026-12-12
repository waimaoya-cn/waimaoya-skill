# Section 视觉设计与组合指南

> 每个 section 的 UI 特征、视觉角色、以及如何组合出美观页面。

---

## Section 视觉角色分类

每个 section 在页面中扮演不同的视觉角色，按"视线流向"分为 6 层：

| 层级 | 角色 | 典型 section |
|------|------|-------------|
| 1. 抓眼球 | 首屏大面积视觉冲击 | `slider`, `image-with-text-2`, `banner-with-slider` |
| 2. 建信任 | 小图标+卖点提炼 | `icon-box`, `press` |
| 3. 给选择 | 商品分类/产品展示 | `featured-collection`, `collection-list`, `collection-tabs`, `product-tabs` |
| 4. 讲故事 | 图文品牌介绍 | `image-with-text`, `custom-content`, `rich-text` |
| 5. 做证言 | 社会证明 | `testimonials`, `brand-list`, `gallery`, `lookbook` |
| 6. 促转化 | 行动号召 | `newsletter`, `promotion-banner`, `countdown-timer`, `scrolling-promotion` |

---

## 每个 Section 的详细 UI 特征

### slider — 全宽轮播 Hero

| 属性 | 说明 |
|------|------|
| **视觉** | 首屏全宽大图轮播，每张图 = 一个 slide |
| **何时用** | 任何想要"大图冲击"的场景，17/24 主题使用 |
| **推荐位置** | 第 1 个 section |
| **主要参数** | `slideshow_height: "adapt"`(自适应) / `"fullscreen"`(全屏)；`autorotate: true`(自动播放)；`show_dots: true`(底部圆点指示器)；`show_overlay: false`(遮罩层) |
| **Blocks** | `slider_item` — 每张图可配 `content_position`(文字位置: 左中/居中/右中)、`text_color`(light/dark)、`title`、`subheading`、`description`、`button_link` |
| **搭配建议** | 3 张 slide 最佳（baby/watch/sneaker 都用 3 张）；单张适合 gym/珠宝（大气简洁） |
| **配色** | 通常不设 `color_scheme`（沿用全局），图为主 |

### image-with-text-2 — 全宽大图+文字叠加 (Hero 替代)

| 属性 | 说明 |
|------|------|
| **视觉** | 单张全宽大图 + 文字/按钮叠加在图上 |
| **何时用** | 替代 slider 做首屏（11/24 主题使用）。适合品牌氛围感强的场景 |
| **推荐位置** | 第 1 个 section 或段间穿插 |
| **主要参数** | `hero_size: "adapt"`；`content_position: "left middle"`(文字在左边中间)；`parallax: true`(视差滚动)；`enable_bg_zoom_effect: true`(背景缓慢缩放) |
| **搭配建议** | christmas 用 badge-sale 配色 + 倒计时做促销 Hero；gym 用黑底+大图做力量感；speaker 用两个 `image-with-text-2` 分层展示 |
| **配色** | 可设 `color_scheme` 覆盖全局背景色，watch 用 `dark` 制造高端感 |

### banner-with-slider — 左图右滑动卡片

| 属性 | 说明 |
|------|------|
| **视觉** | 左边 1-4 张固定 banner 图 + 右边文字滑动卡片 |
| **何时用** | 需要同时展示多个 banner + 一段文案的场景（2/24 主题） |
| **Blocks** | `item_slide` — 带标题和按钮文字 |
| **搭配建议** | sapphire 用 `layout-2` 双列 banner+文字滑动；grove 用 `layout-1` |

### featured-collection — 精选商品网格 ⭐ 最常用

| 属性 | 说明 |
|------|------|
| **视觉** | 商品卡片网格（可滑动/静态），显示产品图+名+价格 |
| **何时用** | **必用** — 28/24 主题出现次数最高。精选某专辑的商品展示 |
| **推荐位置** | 第 3-4 个 section（商品展示区） |
| **主要参数** | `items_per_row`: 3-5 个/行（最多 5）；`enable_slider: true/false`(横向滑动)；`product_to_show`: 4-12 个；`show_countdown: true`(限时促销倒计时) |
| **搭配建议** | **两个 featured-collection 连用**很常见（bags/boutique/book/gym/jewelry/pod/speaker/surfboard 都这样做），第一个展示热卖，第二个展示新品；`items_per_row=5` 做密集展示（book/ceramic/gym/sneaker/watch 的高端感用法）；`items_per_row=3` 做大图慢逛（coffee/speaker/surfboard 的悠闲感） |
| **关键技巧** | 5 列适合图片偏小的展示型；3 列大图适合高端/设计感产品；`enable_slider=true` 适合移动端 |

### collection-list — 分类专辑网格

| 属性 | 说明 |
|------|------|
| **视觉** | 方形/圆形专辑封面网格，点击进专辑详情 |
| **何时用** | 引导用户按分类浏览 — 19/24 主题 |
| **推荐位置** | featured-collection 之前或之后 |
| **主要参数** | `layout: "grid"`(网格式) / `"left-side"`(左大图+右列表)；`items_per_row: 3-6`；`card_style: "standard"`；`hover_effect: "scaling-down"`(悬停缩小) |
| **Blocks** | `collection_block` — `collection`(专辑选择器) + `title`(显示标题) + `item_image`(封面图) |
| **搭配建议** | 3-5 个专辑最佳；baby 用两个 collection-list 区分"Eating"/"Clothing"/"Decor & Toy" 三大类；main/pod/sapphire 用 6 列密集展示 |
| **关键技巧** | `items_per_row=6` + `layout=grid` 做全品类导航（综合性商城）；`items_per_row=3` 突出每个品类的视觉封面 |

### product-tabs — 商品 Tab 切换

| 属性 | 说明 |
|------|------|
| **视觉** | 顶部 Tab 标签切换不同专辑的商品 |
| **何时用** | 有多个子品类要展示，用 Tab 节约空间（6/24 主题） |
| **主要参数** | `heading_size: "h3"`；`color_scheme: "default"` |
| **Blocks** | `tab` — 每个 tab 关联一个 collection |
| **搭配建议** | 运动类（bike/gym）和综合类（main/parade/sapphire）常用 |

### collection-tabs — 专辑 Tab 切换

| 属性 | 说明 |
|------|------|
| **视觉** | 左侧标题+大图，右侧商品 Tab 切换（带序号 prefix） |
| **何时用** | 产品线丰富的综合性商城（3/24 主题: main/parade/sneaker） |
| **主要参数** | `trigger_behavior: "hover"`(hover 切换 Tab)；`image_position: "right"`(图片在右)；`prefix_header: "ordinal_number"`(序号前缀) |
| **Blocks** | `collection` — 每个 tab = 一个专辑 |

### image-with-text — 图文模块

| 属性 | 说明 |
|------|------|
| **视觉** | 左图右文（或反过来），大面积图片 + 标题/描述/按钮 |
| **何时用** | 品牌介绍、单品深度展示、功能点说明（18/24 主题，第二常用） |
| **推荐位置** | 商品展示区之后（第 5-6 个 section） |
| **主要参数** | `layout: "left"`(图左) / `"right"`(图右)；`image_column_size: "6"/"7"/"8"`(图片占比 6-8/12)；`text_size: "medium"`；`content_alignment: "left"` |
| **搭配建议** | **图右更抢眼**（boutique/halloween/gym②/watch 都选 right）；**两个 image-with-text 连续使用**（gym/speaker 各用 2 个做功能点拆分）；图左适用于"先看文字再看产品"的品牌故事场景 |
| **关键技巧** | `image_column_size: "8"` 大图突出产品视觉；`"6"` 图文平衡；Boutique 用 `left+8` 做大尺寸搭配展示 |

### icon-box — 品牌卖点图标

| 属性 | 说明 |
|------|------|
| **视觉** | 一行小图标 + 文字标题 + 简短描述 |
| **何时用** | 传达品牌卖点/信任理由（17/24 主题） |
| **推荐位置** | Hero 之后（第 2 个 section） |
| **主要参数** | `item_per_row: 3-4`；`color_scheme` 可自定义底色 |
| **Blocks** | `iconbox` — icon 图片 + title + content |
| **搭配建议** | **4 列最常用**；bike/smartlight 用两个 icon-box 区分不同卖点组（第一个讲产品特性，第二个讲服务保障）；keyboard 用 `color_scheme: "dark"` 做暗底图标 |
| **示例文案** | "Free Shipping" / "Secure Payment" / "24/7 Support" / "Easy Returns" |

### brand-list — 品牌 Logo 墙

| 属性 | 说明 |
|------|------|
| **视觉** | 一行品牌 Logo 平铺 |
| **何时用** | 展示合作品牌（6/24 主题） |
| **推荐位置** | 页面中后段 |
| **主要参数** | `item_per_row: 3-6`；`column_gap: 0`(紧凑) 或 `30`(宽松) |
| **Blocks** | `image` — 品牌 Logo 图片 + 可选 link |
| **搭配建议** | boutique/sneaker 用 6 列密集 Logos 墙；gym 用 3 列大 Logo + 黑底 |

### testimonials — 客户评价

| 属性 | 说明 |
|------|------|
| **视觉** | 客户头像+名字+星级评分+评价文字 |
| **何时用** | social proof — 9/24 主题 |
| **推荐位置** | 页面后段（倒数 2-3 位），商品展示和品牌介绍之后 |
| **主要参数** | `design: "testimonials-1"`~`"testimonials-8"`(8 种布局)；`show_stars: true`(星级)；`color_scheme` 强烈建议设专门的背景色 |
| **Blocks** | `testimonial` — 头像+名+评分+评价+产品链接 |
| **搭配建议** | 3 或 6 条评价；dark 底色做高端评价（keyboard/christmas）；用自定义 scheme 做品牌色背景（baby/bike/pet） |

### gallery — 图库

| 属性 | 说明 |
|------|------|
| **视觉** | Instagram 风格图片网格 |
| **何时用** | 产品实拍/lifestyle 图展示（8/24 主题） |
| **推荐位置** | 偏后（social proof 区） |
| **主要参数** | `layout: "grid"`；`grid_columns: 5`；`icon: "instagram"`(左上 Instagram 图标)；`column_gap: 0`(无间距=无缝拼接) |
| **Blocks** | `image` — 图片 + 链接 |
| **搭配建议** | 5 列无缝拼接 = Instagram 风格；pod 用两个 gallery |

### lookbook — 穿搭画册

| 属性 | 说明 |
|------|------|
| **视觉** | 大图+热区标记+弹出商品信息 |
| **何时用** | 服饰/鞋/首饰 — 9/24 主题 |
| **推荐位置** | 中间偏后 |
| **主要参数** | `item_per_row: 3`；`color_scheme` 通常不设 |
| **Blocks** | `item` / `lookbook-hero` / `lookbook-slider` / `shop-this-look` |
| **搭配建议** | boutique 和 parade 用两个 lookbook；sneaker 用 3 列做上脚穿搭展示 |

### rich-text — 富文本引导语

| 属性 | 说明 |
|------|------|
| **视觉** | 纯文字区域，居中大字标题+描述+按钮 |
| **何时用** | 页面引导语/品牌宣言（3/24 主题） |
| **推荐位置** | Hero 之后，作为"开场白" |
| **主要参数** | `content_alignment: "center"`；`color_scheme: "default"` |
| **Blocks** | `heading`(大标题), `text`(正文), `button`(行动按钮) |
| **搭配建议** | boutique 用 `padding_top: 200` 做大留白开场；keyboard 用 `rich-text → slider` 先说再秀 |

### custom-content — 自定义 HTML 内容

| 属性 | 说明 |
|------|------|
| **视觉** | 完全自定义的 HTML 块 |
| **何时用** | 模板 section 无法满足时需要自定义内容（12/24 主题） |
| **Blocks** | `html`(原始 HTML), `image`, `image_card`, `text`, `image_with_text`, `countdown` |
| **搭配建议** | halloween 大量依赖 custom-content 做节日特殊布局；coffee 用 custom-content 做极简自定义 |

### newsletter — 邮件订阅

| 属性 | 说明 |
|------|------|
| **视觉** | 邮件输入框 + 订阅按钮，通常全宽 |
| **何时用** | 最后转化 — 8/24 主题 |
| **推荐位置** | **最后一个 section**（永远是页面收尾） |
| **主要参数** | `color_scheme: "dark"`(推荐) / `"badge-hot"`；`form_design: "2"`(紧凑型)；`form_layout: "vertical"` |
| **搭配建议** | **dark 色 newsletter 是标准做法**（watch/keyboard）；christmas 用 badge-hot；form_design:2 最精致 |
| **关键技巧** | 永远放在最后——这是页面的 natural ending |

### 促销类 section

| section | 何时用 | 配色 | 位置 |
|---------|--------|------|------|
| `countdown-timer` | 节日限时促销 | `badge-sale`(红) | Hero 之后 |
| `promotion-countdown-timer` | 带文字+按钮的倒计时 | `badge-sale` | Hero 之后 |
| `promotion-banner` | 全宽促销大 Banner | `default` | 中间偏后 |
| `scrolling-promotion` | 顶部跑马灯促销条 | `badge-hot`(橙) | 第 1-2 个 section |

---

## 页面组合最佳实践

### 标准通用公式（8 section）

```
custom-code → slider/image-with-text-2 → icon-box → featured-collection → collection-list → image-with-text → testimonials → newsletter
```

这是 **sneaker/watch/bags/ceramic** 等多款主题的共同骨架。

### 极简公式（4 section）

```
custom-content → featured-collection → collection-list → custom-content
```

coffee 的做单品类品牌官网。

### 超丰富公式（12-15 section）

```
slider → collection-list → product-tabs → lookbook → scrolling-promotion → collection-tabs → brand-list → image-comparison → collection-list → testimonials → gallery → icon-box
```

main 的综合型商城。

### 按品类推荐组合

| 品类 | 推荐公式 | 参考 |
|------|---------|------|
| 鞋类 | slider→featured-collection×2→lookbook→collection-tabs→brand-list→newsletter | sneaker |
| 手表 | slider→collection-list→featured-collection→image-with-text→image-with-text-2(暗色)→blog-posts→newsletter(暗色) | watch |
| 健身 | slider(黑底)→brand-list→featured-collection→image-with-text×2→image-with-text-2→icon-box | gym |
| 珠宝 | slider→image-with-text→featured-collection→image-with-text-2→featured-collection→favorite-product-slider→gallery→icon-box | jewelry |
| 时装精品 | slider→promotion-countdown-timer→rich-text→lookbook→featured-collection×2→collection-image-showcase→image-with-text→brand-list→testimonials→collection-list→newsletter→icon-box | boutique |
| 科技产品 | slider→icon-box→image-with-text→image-with-text（功能点）→featured-collection→image-with-text-2→featured-collection→image-with-text-2 | speaker |
| 极简品牌 | custom-content→featured-collection(3列大图)→collection-list(3列)→custom-content | coffee |
| 暗黑风格 | rich-text(浅色字)→slider(黑底)→icon-box(暗底)→image-with-text→video→testimonials(暗底)→newsletter(暗底) | keyboard |

### 配色搭配规则

| section | 推荐 color_scheme |
|---------|------------------|
| 首屏 Hero (slider/image-with-text-2) | 不设（用图为主）或 dark |
| 卖点图标 (icon-box) | default 或自定义淡色 scheme |
| 商品展示 (featured-collection, collection-*) | default 或自定义浅色 scheme |
| 图文介绍 (image-with-text) | default |
| 客户评价 (testimonials) | 自定义 scheme 或 dark |
| 邮件订阅 (newsletter) | **dark** 或 badge-hot |
| 促销倒计时 | badge-sale |

### 内容密度建议

| 密度 | section 数 | 适用类型 |
|------|-----------|---------|
| 极简 | 4-5 | 单品类品牌官网、精品店 |
| 标准 | 7-8 | 垂直品类独立站（最通用） |
| 丰富 | 9-10 | 多品类、重视内容营销 |
| 超丰富 | 12+ | 综合性商城、时装 |

---

## 实战装修速查

### "我想要高端感"

- slider 用单张大图 + `content_position: "left middle"`
- featured-collection `items_per_row=3` 大图展示
- image-with-text `layout: "right"` + `image_column_size: "8"`
- testimonials `color_scheme: "dark"` 黑底白字
- newsletter `color_scheme: "dark"`
- 配色：深色按钮 + 大留白

### "我想要节日促销感"

- image-with-text-2 `color_scheme: "badge-sale"` 红底 Hero
- countdown-timer `color_scheme: "badge-sale"`
- icon-box × 2（一个讲礼品指南，一个讲促销政策）
- scrolling-promotion `color_scheme: "badge-hot"` 顶部跑马灯
- newsletter `color_scheme: "badge-hot"`

### "我想要时尚潮流感"

- slider 3 张 lifestyle 大图
- lookbook 3 列穿搭展示
- featured-collection `items_per_row=5` 密集潮流单品
- collection-tabs 做品类切换
- brand-list 6 列 Logo 墙

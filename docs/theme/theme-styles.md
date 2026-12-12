# 主题样式库 — 24 套经典预置样式 + 16 款公司官网型

> 每个子文件夹 `samples/new_default_theme/{name}` 是一套完整的装修样式，涵盖 `config/settings_data.json` + `templates/home.json` + `sections/header-group.json` 等。
> v6.98：以下 24 套为经典 B2C 主题风格；v6.96 新增 16 款公司官网型示例（industry/engineering/construction/factory 等）的配色/布局以 `samples/new_default_theme/_index.json` 为准，本文件不再逐条展开。

## 样式分类维度

### 按视觉风格

| 风格 | 主题 | 配色特征 | 背景色 |
|------|------|---------|--------|
| 暗色系 | gym, keyboard, halloween | 深色底 + 高对比 | #000000 |
| 暖色系 | coffee, smartlight, baby | 米黄/粉色调 | #f2efe8, #ffffff |
| 科技风 | electronic, keyboard, smartlight | 蓝/灰 + 亮色强调 | #ffffff, #000000 |
| 奢华风 | jewelry, boutique, sapphire | 白底 + 黑金 | #FFFFFF |
| 季节主题 | christmas, halloween | 红色/橙色强调 | #ffffff, #000000 |
| 运动风 | gym, sneaker, surfboard | 活力颜色 | #000000, #ffffff |
| 极简风 | coffee, watch, main | 低饱和 + 大留白 | #ffffff |
| 手工艺 | ceramic, grove, pet | 自然色调 | #FFFFFF, #ffffff |

### 按产品卡片配置

| 卡片比例 | 主题 |
|---------|------|
| `1/1` (正方形) | baby, bags, gym, watch, coffee, halloween, pet, pod |
| `3/4` (竖长) | sneaker, boutique, keyboard, jewelry |

### 按容器宽度

| container_width | 主题 |
|-----------------|------|
| 1170 | christmas, electronic, pod |
| 1200 | boutique, grove, keyboard, main, parade, sapphire, sneaker |
| 1280 | baby, bags, bike, ceramic, coffee, gym, halloween, pet, surfboard, watch |
| 1400 | smartlight |
| 1600 | jewelry (特宽，适合首饰大图展示) |

> 📊 Section 使用频率统计与排版配方见 [`layout-recipes.md`](./layout-recipes.md)。

---

## 每个样式的详细分析

### 1. baby — 婴儿用品

- **风格**: 暖色、柔和、温馨
- **背景**: #ffffff
- **按钮**: #e1927f (粉珊瑚)
- **首页结构** (10 sections):
  `custom-code → slider → collection-list → featured-collection → image-with-text → collection-list → testimonials → brand-list → image-with-text-2 → gallery`
- **特色**: 两个 collection-list（分别展示不同年龄段的专辑）、testimonials 用 `scheme-1a4ce` 配色、brand-list 展示合作品牌
- **容器**: 1280/1620

### 2. bags — 包包

- **风格**: 简洁、大方、白底
- **首页结构** (7 sections):
  `slider → featured-collection → collection-list → featured-collection → featured-product-slider → image-with-text → gallery`
- **特色**: 两个 featured-collection 展示不同产品线、featured-product-slider 突出单品

### 3. bike — 自行车/运动装备

- **风格**: 红色强调（#B23B21 按钮）
- **首页结构** (8 sections):
  `custom-code → image-with-text-2 → icon-box → product-tabs → testimonials → image-with-text → icon-box → newsletter`
- **特色**: 无 slider、Hero 用 `image-with-text-2` 全宽大图、两个 icon-box 展示不同卖点、`product-tabs` 标签切换

### 4. book — 书店

- **风格**: 干净简单
- **首页结构** (10 sections):
  `custom-code → slider → icon-box → custom-content → featured-collection → image-with-text → featured-collection → custom-content → collection-list → custom-content`
- **特色**: 大量 `custom-content`（HTML 富文本自定义）、两个 featured-collection 区分类别
- **默认配色**: 未设 default_color_scheme（使用系统默认）

### 5. boutique — 精品店（最复杂的主题之一）

- **风格**: 奢华精品店、多变
- **首页结构** (15 sections — 最多):
  `slider → promotion-countdown-timer → rich-text → lookbook → featured-collection → favorite-product-slider → collection-image-showcase → featured-collection → image-with-text → brand-list → lookbook → testimonials → collection-list → newsletter → icon-box`
- **特色**: 
  - 仅此主题使用 `promotion-countdown-timer`（带促销倒计时 label）
  - 两个 `lookbook` section 做穿搭展示
  - `collection-image-showcase` 用暗色 `dark` 配色
  - `favorite-product-slider` 突出推荐单品
  - 产品卡片 3/4 竖长比例
- **容器**: 1200/1400

### 6. ceramic — 陶瓷工艺品

- **风格**: 白底、手工艺感
- **首页结构** (7 sections):
  `custom-code → slider → featured-collection → collection-list → press → lookbook → image-with-text-2`
- **特色**: 唯一使用 `press`（媒体报道）的主题、lookbook 展示手工艺细节

### 7. christmas — 圣诞节主题

- **风格**: 节日喜庆、红色 badge-sale 色调
- **首页结构** (9 sections):
  `custom-code → image-with-text-2 → countdown-timer → collection-list → featured-collection → icon-box → icon-box → testimonials → newsletter`
- **特色**: `countdown-timer`（倒计时）用 badge-sale、两个 icon-box 展示节日礼物指南、testimonials 用 dark 底、newsletter 用 badge-hot

### 8. coffee — 咖啡馆

- **风格**: 极简、暖调米色 (#f2efe8)
- **首页结构** (4 sections — 最少):
  `custom-content → featured-collection → collection-list → custom-content`
- **特色**: 最少 section 数（极致简约）、全部用 `custom-content` 自定义、两个商品展示区域

### 9. electronic — 电子产品

- **风格**: 白底科技风、蓝调
- **首页结构** (9 sections):
  `custom-code → slider → custom-content → collection-list → featured-collection → custom-content → featured-collection → image-with-text → icon-box`
- **特色**: 两个 featured-collection（分类展示）、两个 custom-content 自定义区域

### 10. grove — 园林/有机

- **风格**: 自然绿色、有机感
- **首页结构** (8 sections):
  `slider → product-tabs → banner-with-slider → collection-list → lookbook → brand-list → testimonials → gallery`
- **特色**: `banner-with-slider`（带滑块的 banner）、`product-tabs` 做分类切换

### 11. gym — 健身房 ⭐

- **风格**: 暗黑 + 霓虹黄 (#ecff12)
- **背景**: #000000 （唯一黑底默认主题）
- **首页结构** (9 sections):
  `custom-code → slider → brand-list → featured-collection → image-with-text → featured-collection → image-with-text → image-with-text-2 → icon-box`
- **特色**: 
  - **唯一 黑底默认配色** 的主题
  - 按钮 #ecff12 荧光黄 —— 视觉冲击力极强
  - default color_scheme = "default" 但 bg=#000000
  - footer bg=#1b1b1b，按钮保持荧光黄
  - 中文字色使用 #fff 而非 #222
  - 产品卡片隐藏 cart_button（适合展示型官网）

### 12. halloween — 万圣节

- **风格**: 暗黑 + 橙/紫
- **首页结构** (8 sections):
  `custom-code → custom-content → custom-content → image-with-text → scrolling-promotion → featured-collection → custom-content → newsletter`
- **特色**: 主要靠 `custom-content`（HTML 自定义）、`scrolling-promotion` 跑马灯展示促销信息

### 13. jewelry — 珠宝 ⭐

- **风格**: 高奢华、特别宽的容器
- **容器**: 1600/1400 — **最宽的主题**
- **首页结构** (9 sections):
  `custom-code → slider → image-with-text → featured-collection → image-with-text-2 → featured-collection → favorite-product-slider → gallery → icon-box`
- **特色**: 
  - 特宽容器适配珠宝大图
  - `favorite-product-slider` 滑块推单品
  - 两个 featured-collection 区分类别
  - `gallery` 展示多张精品图
  - 产品卡片 3/4 竖比例

### 14. keyboard — 键盘/外设 ⭐

- **风格**: 暗黑科技 (#000000 + #2D5BFE 蓝)
- **default_color_scheme**: "dark" — **唯一用 dark 作为默认的主题**
- **背景**: #000000, 文字: #EBE9D2 暖米色
- **首页结构** (8 sections):
  `custom-code → rich-text → slider → icon-box → image-with-text → video → testimonials → newsletter`
- **特色**: 
  - 唯一默认 dark 配色
  - 按钮 #2D5BFE 亮蓝
  - 文字 #EBE9D2 暖米色（不是纯白）
  - `video` section 展示产品视频
  - 产品卡片 3/4 竖比例

### 15. main — 主要内容（综合性）

- **风格**: 内容丰富、多section
- **首页结构** (12 sections):
  `slider → collection-list → product-tabs → lookbook → scrolling-promotion → collection-tabs → brand-list → image-comparison → collection-list → testimonials → gallery → icon-box`
- **特色**: 综合性最强——同时使用了 `product-tabs`, `collection-tabs`, `image-comparison`, `scrolling-promotion`, `lookbook`

### 16. parade — 游行/活动

- **风格**: 活泼、多彩
- **首页结构** (9 sections):
  `slider → product-tabs → lookbook → lookbook → scrolling-promotion → collection-tabs → collection-list → testimonials → newsletter`
- **特色**: 两个 lookbook、`product-tabs` + `collection-tabs` 双重切换

### 17. pet — 宠物用品

- **风格**: 绿色强调 (#5ea274)
- **首页结构** (8 sections):
  `custom-code → slider → image-with-text → icon-box → featured-collection → collection-list → testimonials → gallery`
- **特色**: `icon-box` 展示宠物卖点、gallery 展示萌宠图片

### 18. pod — 耳机/音频

- **风格**: 浅灰底 (#f7f7f7)
- **首页结构** (10 sections):
  `custom-code → image-with-text-2 → featured-collection → image-with-text → collection-list → featured-collection → gallery → featured-collection → icon-box → gallery`
- **特色**: 3 个 featured-collection（最多）、2 个 gallery、产品密度最高

### 19. sapphire — 蓝宝石

- **风格**: 奢华蓝
- **首页结构** (8 sections):
  `banner-with-slider → collection-list → countdown-timer → product-tabs → image-with-text → lookbook → promotion-banner → icon-box`
- **特色**: `banner-with-slider` 替代 slider、同时使用 countdown-timer + promotion-banner

### 20. smartlight — 智能灯

- **风格**: 暖橙强调 (#ffc1a7)、科技感
- **首页结构** (8 sections):
  `custom-code → custom-content → collection-list → icon-box → product-tabs → custom-content → icon-box → blog-posts`
- **特色**: 大量 custom-content 自定义布局、两个 icon-box、`blog-posts` 展示内容营销

### 21. sneaker — 运动鞋 👟

- **风格**: 运动潮流
- **首页结构** (8 sections):
  `custom-code → slider → featured-collection → lookbook → featured-collection → collection-tabs → brand-list → newsletter`
- **特色**: 
  - 产品卡片 3/4 竖比例（鞋类竖图）
  - `collection-tabs` 做鞋类分类切换
  - `lookbook` 展示上脚穿搭
  - `brand-list` 展示合作鞋品牌

### 22. speaker — 音箱

- **风格**: 白底、大量图文
- **首页结构** (9 sections):
  `custom-code → slider → icon-box → image-with-text → image-with-text → featured-collection → image-with-text-2 → featured-collection → image-with-text-2`
- **特色**: 图文占比最高——4 个 image-with-text + image-with-text-2，用于展示产品功能点

### 23. surfboard — 冲浪板

- **风格**: 阳光运动、黄色按钮 (#ece770)
- **首页结构** (7 sections):
  `slider → rich-text → featured-collection → image-with-text → collection-list → featured-collection → image-with-text-2`
- **特色**: `rich-text` 引导语、按钮黄色与阳光沙滩主题呼应

### 24. watch — 手表 ⌚

- **风格**: 经典黑、简约
- **首页结构** (7 sections):
  `slider → collection-list → featured-collection → image-with-text → image-with-text-2 → blog-posts → newsletter`
- **特色**: 
  - `image-with-text-2` 用 dark 配色营造高级感
  - newsletter 也用 dark 底色
  - blog-posts 展示品牌内容

---

## 装修样式中的通用模式

### 0. cardID 与 visibility（所有 section 必有的两个字段）

每个 section 的 `settings` 中**必须**包含：

| 字段 | 说明 |
|------|------|
| `cardID` | 字符串，**值等于 section 在 `sections` 对象中的 key**。如 key 为 `"brand-list-FsoIo6icGv"`，则 cardID 也是 `"brand-list-FsoIo6icGv"` |
| `visibility` | 布尔值，`true` 显示，`false` 时 HTML 在 DOM 中但通过 CSS 隐藏 |

### 1. 首页 section 编排模式

大多数主题的首页遵循以下编排：

```
┌─────────────────────┐
│  Hero (slider / image-with-text-2)  │  ← 第一屏：抓住注意力
├─────────────────────┤
│  Icon Box (品牌卖点/信任指标)        │  ← 第二屏：建立信任
├─────────────────────┤
│  Featured Collection (精选商品)      │  ← 第三屏：商品展示
├─────────────────────┤
│  Collection List (分类浏览)          │  ← 第四屏：引导分类
├─────────────────────┤
│  Image + Text (品牌故事/单品介绍)    │  ← 第五屏：内容营销
├─────────────────────┤
│  Testimonials / Brand List           │  ← 第六屏：社会证明
├─────────────────────┤
│  Gallery / Lookbook                  │  ← 第七屏：视觉展示
├─────────────────────┤
│  Newsletter / Footer                 │  ← 结尾：转化/订阅
└─────────────────────┘
```

### 2. 页面间固定 section 分布

不同页面类型有一些"天生"就存在的固定 section（由系统安装时自动创建，不通过"添加卡片"添加）：

| 页面 | 固定 section (所有主题必有的) | 可选 section |
|------|---------------------------|------------|
| `product.json` | `breadcrumb`, `main-product`, `main-product-details-tabs`, `product-recommendations` | `icon-box`, `collapsible-tabs` |
| `collection.json` | `main-collection-page-header`, `main-collection-product-grid` | `custom-code` |
| `page.about-us.json` | `page-about-us`, `rich-text` (x2), `gallery`, `image-with-text-2`, `multiple-image-with-text` | — |
| `page.faqs.json` | `page-faqs` | — |
| `page.find-a-store.json` | `page-find-a-store`, `empty-space`, `custom-code` | — |

> 非首页的 `custom-code` 出现在 24/24 个 `page.find-a-store.json` 中—说明每个页面类型都可能独立使用 custom-code 注入自定义 CSS

### 3. 配色方案使用模式

- **section 级别 color_scheme 不填（null/空）** → 沿用全局 `default_color_scheme`，保持视觉一致性
- **全局 `default_color_scheme`** → 大部分主题设置为 `"default"`
- **特殊 section 手动指定** → 如 newsletter 用 `dark`、countdown-timer 用 `badge-sale`
- **自定义 scheme** → 16/24 个主题有 UUID 格式自定义配色方案（如 `scheme-xxx`），用于特定 section 的差异化背景
- **唯一 dark 默认**: keyboard（`default_color_scheme: "dark"`）
- **唯一黑底默认**: gym（bg=#000000 但 `default_color_scheme: "default"`）

### 4. 容器宽度模式

| container_width | 适用场景 | 主题 |
|-----------------|---------|------|
| 1170 | 文字/内容密集型 | christmas, electronic, pod |
| 1200 | Shopify 标准宽 | boutique, grove, keyboard, main, parade, sapphire, sneaker |
| 1280 | 最常用（12/24） | baby, bags, bike, ceramic, coffee, gym, halloween, pet, surfboard, watch 等 |
| 1400 | 大图片展示 | smartlight |
| 1600 | 奢侈品/珠宝 | jewelry（唯一） |

### 5. 产品卡片选择

| 比例 | 适用品类 | 主题 |
|------|---------|------|
| `1/1` 正方形 | 日用、手表、食品、珠宝 | baby, bags, gym, watch, coffee, halloween 等 (18/24) |
| `3/4` 竖长 | 服饰、鞋子、首饰 | sneaker, boutique, keyboard, jewelry (6/24) |

### 6. 内容密度分档

| 密度 | 主题 | section 数 | 适用场景 |
|------|------|-----------|---------|
| 极简 | coffee | 4 | 单一产品线、品牌官网 |
| 简约 | bags, ceramic, watch, surfboard | 7 | 垂直品类 |
| 标准 | bike, grove, halloween, keyboard, pet, sapphire, smartlight, sneaker | 8 | 最通用的布局密度 |
| 丰富 | baby, book, christmas, electronic, gym, jewelry, parade, speaker | 9-10 | 多品类、多内容 |
| 超丰富 | main, pod | 10-12 | 综合型商城 |
| 最丰富 | boutique | 15 | 时装精品店、需要大量视觉展示 |

### 7. 促销类 section 使用模式

| 促销类型 | section type | 出现次数 | 典型主题 | 配色建议 |
|---------|-------------|---------|---------|---------|
| 滚动促销条 | `scrolling-promotion` | 3 | halloween, main, parade | `badge-hot` 或 `badge-sale` |
| 倒计时 | `countdown-timer` | 2 | christmas, sapphire | `badge-sale` |
| 促销倒计时+按钮 | `promotion-countdown-timer` | 1 | boutique | `badge-sale` |
| 促销 Banner | `promotion-banner` | 1 | sapphire | `default` |
| 专辑 Tab 切换 | `collection-tabs` | 3 | main, parade, sneaker | `default` |
| 商品 Tab 切换 | `product-tabs` | 6 | bike, grove, main, parade, sapphire, smartlight | `default` |

### 8. 暗色系主题深度对比

| 特征 | gym | keyboard | halloween |
|------|-----|----------|-----------|
| 背景色 | #000000 | #000000 | #000000 |
| 按钮色 | #ecff12 (荧光黄) | #2D5BFE (荧光蓝) | #ffffff (白) |
| 文字色 | #fff | #EBE9D2 (暖米) | #fff |
| 默认配色 | "default" | "dark" (唯一) | "default" |
| footer 底色 | #1b1b1b | #f5f5f5 | (默认) |
| 容器 | 1280/1620 | 1200/1400 | 1280/1620 |
| section 数 | 9 | 8 | 8 |
| 特色 section | 大量 image-with-text | video, newsletter | scrolling-promotion, custom-content |
| 产品卡片 | 1:1, 隐藏 cart_button | 3:4 | 1:1 |

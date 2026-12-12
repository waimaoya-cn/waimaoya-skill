# 模式库与语义词典（Pattern Library）

> 蓝图（ree-blueprint.md）的语义依据：`purpose` → 推荐 waimaoya section 配方。
> 分类依据：`section-taxonomy.json`（Core/Commerce/Business/Marketing 四级）。

## 1. 语义词典（purpose → section 配方）

| purpose | 推荐 section（按优先级） | 说明 |
|---|---|---|
| `brand_introduction` / `hero` | `slider` / `banner-with-slider` / `video-hero` | 首屏主视觉，品牌或核心卖点 |
| `product_showcase` | `featured-collection` / `new-featured-product` / `featured-product-slider` | 商品陈列，绑定专辑 |
| `collection_navigation` | `collection-list` / `collection-tabs` / `collection-showcase` | 专辑分类导航 |
| `story` / `lifestyle` | `image-with-text` / `multiple-image-with-text` / `lookbook` | 品牌故事/生活方式场景 |
| `comparison` / `education` | `custom-content`（表格 HTML）/ `image-comparison` / `specifications` | 参数对比/知识教育 |
| `social_proof` | `testimonials` / `custom-review` / `product-reviews` | 评价/客户证言 |
| `faq` | `collapsible-tabs` / `page-faqs` | 常见问题 |
| `newsletter` | `newsletter` | 订阅 |
| `contact` | `contact-form` / `main-contact` / `maps` | 联系/地图 |
| `business_capability` | `about-counter` / `services-style` / `feature-hero` | B2B 能力/工厂实力 |
| `certification` | `custom-content`（认证徽标）/ `brand-list` | 认证资质 |
| `project_case` | `custom-content`（案例卡片）/ `image-with-text` | 项目案例 |
| `trust` | `icon-box` / `trust_badge` | 服务承诺（物流/售后/质保） |
| `footer_navigation` | `footer` / `footer-group` | 页脚 |
| `content` | `blog-posts` / `press` / `main-blog-*` | 博客/资讯 |
| `conversion` | 各 CTA 按钮 / `promotion-banner` / `countdown-timer` | 促销转化 |

## 2. Ecommerce（B2C/DTC）模式

### Homepage 典型序列
1. Hero（slider/banner-with-slider）
2. 信任条（icon-box：物流/质保/退换）
3. 专辑导航（collection-list）
4. 精选商品（featured-collection）
5. 品牌故事/生活方式（image-with-text）
6. 参数对比（custom-content 表格 / specifications）
7. 视频（video / video-and-text-tab）
8. 评价（testimonials / custom-review）
9. FAQ（collapsible-tabs）
10. 订阅（newsletter）

### Product Page
- 主图画廊（main-product 内置）、变体选择、价格/折扣、库存、描述、规格表（specifications）、评价（product-reviews）、相关推荐（product-recommendations / product-bundles）

### Collection Page
- 筛选（main-collection-product-grid + storefront-filters）、排序、商品网格、分页

## 3. B2B 模式

- Company Intro（image-with-text / about-counter）
- Factory Showcase（custom-content / video / image-with-text）
- Capability（about-counter / services-style / info-card-list）
- Certification（custom-content 徽标墙）
- Project Case（custom-content 案例卡片 / image-with-text）
- RFQ / Contact（contact-form / main-contact）
- Team（team-members）

## 4. Brand 模式

- Hero 品牌宣言（slider / video-hero）
- 品牌故事（image-with-text / lookbook）
- 价值观/使命（custom-content）
- 产品美学展示（gallery / multiple-image-with-text）
- 生活方式场景（image-with-text / hotspots-image）

## 5. Content 模式

- 博客列表（blog-posts / main-blog-collection）
- 文章页（main-blog-article）
- 知识中心导航（collage-tabs / collection-tabs）
- 文档/FAQ（page-faqs / collapsible-tabs）

## 6. 转化优化配方（Conversion）

### B2C
- 首屏 CTA：slider 按钮指向专辑/促销页；按钮样式用 `f-button--primary`
- 信任：icon-box（物流/质保/退换）+ testimonials 靠近商品区
- 紧迫感：countdown-timer / promotion-banner（限时优惠）
- 交叉销售：product-bundles / product-recommendations
- 购物车/收藏：header 开启 cart/wishlist 图标

### B2B
- 询价 CTA：contact-form 区块 + 首屏/内容区询价按钮
- 能力证明：about-counter（工厂/年产量/客户数）+ certification 徽标
- 案例：project_case 卡片增强信任
- 下载：catalog PDF 链接（custom-content / custom-code）
- 联系：footer + contact-form + maps

## 7. 保真度铁律（Fidelity Guard）

> 配方只是"语义起点"，不是"可以直接交付的等价物"。**1:1 复刻时，映射前必须对比原站视觉，判定 fidelity，并同步产出 visual_spec（layout/acceptance 必填，见 ree-blueprint.md）**。

- 原站区块视觉与配方 section 默认渲染**明显不同**（营销 Tab、徽章/划线价/双 CTA、非对称网格、玻璃卡片轮播、故事图卡等）→ **禁止硬套默认 section**，标 `fidelity: custom_required`，走 custom-content 或 __new__（component-development.md）。
- `match`：现有 section 配置后与原站视觉一致（如纯 hero 轮播、标准商品网格、订阅条）。
- `approximate`：可接受轻微偏差（字体近似、间距微调），必须写 `deviation_note` 并在蓝图评审时给用户看。
- BLUETTI 实测教训（2026-08）：
  - Most Popular（Tab 胶囊+营销商品卡）→ 硬套 featured-collection = 判"没复刻"
  - 场景区（2+3 非对称网格）→ 硬套 collection-list 等宽网格 = 网格崩坏
  - Hear from the Pro（6 卡用户故事轮播）→ 硬套 testimonials = 与原站完全不同，被误认为"多出来的模块"
  - Awards（深色大图 + 玻璃卡轮播）→ 硬套 image-with-text = 样式缺失

## 8. QA 验收基线（复刻必查）

- h1 唯一（SEO）、section 数与蓝图一致、无横向溢出
- Lighthouse：Performance ≥60 / SEO ≥90 / Accessibility ≥90 / Best Practices ≥90
- 三端（PC/平板/手机）截图 qwen 对比：布局/配色/间距/错位（≤5 轮）
- verify-theme / theme-spacing-check / theme-plugins 全绿

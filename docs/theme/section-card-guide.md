# 装修卡片使用指南

> 本文档记录每个可用装修卡片的用途、推荐默认配置和使用注意事项。
> 
> 数据来源：24 个 sample 示例主题 + section.liquid 的 `{% schema %}`。
> 量化统计：`docs/theme/section-card-guide.json`（由 `temp/_card_guide.js` 生成）。
> 
> 添加卡片时：**必须按本文档的推荐 block 数量生成足够的子卡片，每个子卡片的 settings 按 block-settings-defaults.js 补齐。**

---

## 总原则

1. **装修 home 页时，优先从 samples/new_default_theme 中找到最匹配的模板，在其基础上修改，不要凭空构造。**
   - sample 路径：先运行 `node scripts/theme/sample-store.js --identity=new_default_theme --materialize=<主题名>`，再读取输出目录下 `templates/home.json`
   - 模板的 JSON 结构已被 WaiMaoYa 系统验证过，字段完备、不会 500
2. **修改 ≠ 重写**：只改文案（heading/description）、配色（color_scheme）、专辑/产品 ID、图片 URL
3. **别忘记 header-group.json 和 footer-group.json** — 公告栏、品牌名、页脚在这些文件里
4. **别忘记 settings_data.json** — 全局 CSS、配色方案、图片比例

1. **添加卡片时不要只生成 1 个子卡片** — 参考本文档的"典型子卡片数"
2. **每个 block.settings 必须包含所有 schema 定义的字段** — 用 `getBlockDefaults(sectionType, blockType)` 获取
3. **字段名必须与 schema 的 `id` 一致** — 见 `scripts/theme/block-settings-schema.js`
4. **多个子卡片的内容要差异化** — title、description 不能全是相同的占位文字
5. **section 级别的 heading 不允许为空** — 必须通过 AI 生成有意义的标题（结合店铺定位/行业/上下文）
   - ❌ `"heading": { "text": "" }` 或 `"heading": null`
   - ✅ `"heading": { "text": "Season's Best Sellers" }`
   - 每个 section 的 heading 要对应当前 section 的目的（slider 用宣传语、featured-collection 用专辑名、icon-box 用特性标题等）
   - subheading 和 description 也应有值，至少 heading 不可为空
5. **图片宽高比设置（`pcard_image_ratio` / `article_image_aspect_ratio` / `image_ratio` 等）默认一律设为 `" "`（空格 = 使用全局配置）**
   - 全局配置 `pcard_image_ratio` 通过 `scripts/theme/detect-image-ratio.js` 自动检测实际商品图片比例来推荐
   - 检测结果：本店 80% 商品为 3/4，全局设为 `"3/4"`

---

## 卡片清单

### slider — 幻灯片

- **用途**：首页顶部大图轮播，展示品牌形象或推广活动
- **典型子卡片数**：**3 个**（slider_item）× 17 个主题
- **🚨 装修时只允许使用 `image_slide` block，严禁 `video_slide`**
  - video_slide 无法通过图片替换装饰，与装修流程冲突
  - 如果模板的 slider 默认使用 video_slide → 必须替换为 image_slide
- **典型子卡片数**：**3~4 个**（image_slide）
- **注意**：PC 图 `image_url_pc`（1920×900）和移动端 `image_url_mobile`（800×1200）都要填
- **文字覆盖**：文字通常白色，图片需留暗区

### icon-box — 图标盒 / 特色促销

- **用途**：展示品牌核心卖点（如材质、工艺、配送、售后），图标+标题+描述
- **典型子卡片数**：**3 个**（iconbox）[2-5]
- **注意**：
  - 图片字段是 `image`（不是 `icon`！）
  - 描述字段是 `description`（language_input 类型，不是 `content`！）
  - 标题字段是 `title`（不是 `heading`！）
  - 图标建议 200×200，扁平矢量风格
；来源按 rules #80：Iconify → AI 生图 → 本地图，禁止自生成几何图形  - 子卡片之间卖点要不同（材质/工艺/配送/售后 各一个）

### collection-list — 专辑列表

- **用途**：展示多个商品专辑，每个 block 绑定一个专辑
- **典型子卡片数**：**5 个**（collection_block）[3-6]
- **注意**：
  - `collection` 选择器的 schema type 是 `section_item_type:product_collection`，`section_item_type` 值为 `"product_collection"`
  - 专辑 ID 获取：调用 `docs/collections/collection-list.md` API → 不同 block 选不同专辑
  - `item_image` 是可选的自定义封面图

### featured-collection — 精选商品系列

- **用途**：按专辑展示商品网格，自动拉取专辑内商品
- **子卡片**：无 block
- **⚠️ collection 选择器的 type 必须是 `"product_collection_products"`**（不是 `"product_collection"`！）
  - Schema 定义：`"type": "collection"`（Shopify 兼容简写）
  - 正确值格式：`{ "section_item_type": "product_collection_products", "section_item_param": { "id": "373", "title": "...", "handle": "..." }, "section_item_data": "" }`
  - 专辑 ID 获取：调用 `docs/collections/collection-list.md` API 获取列表 → 随机选一个（或用户指定）→ 提取 `id`/`title`/`handle`
  - 🚨 专辑 ID 必须从真实 API 列表中获取，不可编造
- **推荐设置**：
  - `container` — `"container-fluid"`（全宽）
  - `color_scheme` — `null`（跟随全局主题色）
  - `product_to_show` — 8（显示商品数）
  - `items_per_row` — 4（桌面端每行列数）
  - `heading` — 专辑标题
  - `button_text` — 如 `"Shop more"`
- **注意**：`collection.id` 必须是真实存在的专辑 ID

### testimonials — 客户评价

- **用途**：展示客户评价/口碑，含头像、评价内容、署名
- **典型子卡片数**：**6 个**（testimonial）[3-6] — 样本中最多 6 个
- **注意**：
  - **必须 ≥5 个** 才能撑起页面效果
  - 每个子卡片包含：`title`（评价标题）、`description`（评价内容）、`footer`（署名）、`image`（头像）
  - 评价内容要差异化，署名用不同人名
  - 描述字段是 `description`（不是 `content`！）

### brand-list — 品牌列表

- **用途**：展示合作品牌/认证 logo
- **典型子卡片数**：**6 个**（image）[3-10]
- **注意**：block type 是 `image`，图片字段也是 `image`（同名）
- 图片 400×200，虚构品牌 logo

### gallery — 图片画廊

- **用途**：网格展示图片集
- **典型子卡片数**：**4 个**（image）[3-6]
- **注意**：每张图片可独立设置链接

### image-with-text — 图文模块

- **用途**：左侧图片 + 右侧文字的品牌故事/产品介绍
- **子卡片**：无 block，图片在 section settings（`image`、`image_2`）
- **注意**：`layout` 控制图文左右位置，`image_column_size` 控制图片占比

### image-with-text-2 — 全宽图文背景

- **用途**：全宽背景图 + 居中文字叠加，常用于品牌宣言或推广活动
- **子卡片**：无 block
- **⚠️ 关键设置（填错 UI 会崩）**：
  - `show_overlay` — **必须为 `true`**，否则文字在图片上完全看不清
  - `content_position` — **顺序是 `"center middle"`**（不是 `"middle center"`！），值对应水平-垂直
  - `text_color` — **必须填 `"white"`**（不是 `"light"`！），`light` 不是有效选项
  - `hero_size` — `"adapt"`（自适应）、`"small"`、`"medium"`、`"large"`
- **其他设置**：
  - `parallax` — 视差滚动效果
  - `enable_bg_zoom_effect` — 背景缩放动画
  - `button_label` / `button_link` — CTA 按钮
  - `text` — 正文（支持 HTML）
- **顶层必填**：`blocks: {}`、`block_order: []`、`name`（section 的显示名称）
- **图片要求**：暗背景纹理，留给白色文字居中叠加的暗区

### image-with-text-1 — 灵活图文

- **用途**：每行一个图文组合（可多个 block）
- **典型子卡片数**：按需 1-4 个
- **注意**：每个 block 有 `image` 和 `mobile_image`

### newsletter — 邮件订阅

- **用途**：收集用户邮箱，建立邮件营销列表
- **子卡片**：无 block — **不需要添加任何子卡片**，所有配置在 section settings 中完成
- **必填设置**：
  - `heading` — 订阅标题（如 "Subscribe to Our Newsletter"），提示用户留下邮箱
  - `description` — 订阅说明（如 "Sign up for exclusive offers, new arrivals, and more"）
  - `email_placeholder` — 输入框占位文字（如 "Enter your email"）
  - `submit_button` — 按钮文字（如 "Subscribe"）
  - `show_agreement` — 是否显示隐私协议勾选框
- **可选**：`icon_img` 装饰图标，`form_design` 表单样式，`form_layout` 布局
- **注意**：
  - 标题要吸引人（强调优惠/独家/新品）
  - 描述简短说明订阅价值
  - `color_scheme` 配合整体主题风格

### collection-tabs — 专辑标签

- **用途**：标签切换展示不同专辑的商品
- **典型子卡片数**：**3 个**（collection）[3-3]
- **注意**：每个 tab 绑定一个专辑，`image` 和 `icon` 可选

### product-tabs — 商品标签

- **用途**：标签切换展示不同专辑商品
- **典型子卡片数**：**2 个**（tab）[2-3]

### featured-product-slider — 精选商品轮播

- **用途**：手动挑选商品做轮播展示
- **典型子卡片数**：**3 个**（product）[3-3]
- **注意**：每个子卡片需绑定具体商品

### banner-with-slider — 横幅轮播

- **用途**：多图横幅 + 文字 + 按钮的组合轮播
- **典型子卡片数**：**3 个**（item_slide）[3-3]

### collection-image-showcase — 专辑图片展示

- **用途**：展示专辑封面（3 张图）+ 标题
- **典型子卡片数**：**3 个** [3-3]
- **注意**：每个子卡片有 `image_1`、`image_2`、`image_3` 三张图

### collage-tabs — 拼贴标签

- **用途**：不同 tab 展示不同拼贴布局
- **典型子卡片数**：按需

### custom-content — 自定义内容（万能组装器）

- **用途**：自由组装多种内容块（图片、文字、倒计时、视频等）
- **典型子卡片数**：**2 个** [0-5]
- **注意**：支持的 block type 非常多（html, image_card, image, video, countdown, image_with_text, text_card_with_image, text 等），每种 block 的 settings 完全不一样

### press — 媒体报道

- **用途**：展示媒体报道/新闻链接
- **典型子卡片数**：**6 个** [6-6]

### scrolling-promotion — 滚动促销条

- **用途**：水平滚动的促销文字/图片
- **典型子卡片数**：**6 个** [5-6]

### lookbook — 穿搭手册

- **用途**：时尚穿搭展示，图片上可标 hotspot 链接商品
- **典型子卡片数**：**3 个** [1-3]
- **注意**：block 类型多样（item, lookbook-slider, shop-this-look, lookbook-hero）

### promotion-banner — 促销横幅

- **用途**：带背景图、文字、按钮的促销横幅
- **典型子卡片数**：推荐 1 个 promotion block

### promotion-countdown-timer — 促销倒计时

- **用途**：限时促销倒计时（文字+倒计时+按钮）
- **典型子卡片数**：固定 3 个 block（text + countdown + button）

### image-comparison — 图片前后对比

- **用途**：before/after 滑块对比
- **典型子卡片数**：**2 个** [2-2]

### video — 视频

- **用途**：嵌入视频（YouTube/Vimeo 或本地上传）
- **子卡片**：无 block

### rich-text — 富文本

- **用途**：灵活的文字排版（标题+正文+按钮+图片）
- **典型子卡片数**：**3 个** [3-4]（heading + text + button + subheading）

### countdown-timer — 倒计时

- **用途**：限时倒计时（section 级别，无 block）
- **子卡片**：无 block

---

## 添加卡片时的默认 block 生成规则

```
section type        推荐 block 数    block type
───────────────────────────────────────────────────
slider              3               slider_item
icon-box            3               iconbox
collection-list     5               collection_block
testimonials        6 ⭐            testimonial
brand-list          6               image
gallery             4               image
collection-tabs     3               collection
product-tabs        2               tab
banner-with-slider  3               item_slide
featured-product-slider 3           product
collection-image-showcase 3         collection
press               6               news
scrolling-promotion 6               image + announcement
lookbook            3               shop-this-look
promotion-countdown-timer 3        text + countdown + button
rich-text           3               heading + text + button
```

> ⭐ 标注为重点：testimonials 必须 ≥5 个子卡片才能正常撑起页面。

---

## 错误速查

| 错误写法 | 正确写法 | 影响范围 |
|---------|---------|---------|
| `block.settings.icon` | `block.settings.image` | icon-box |
| `block.settings.content` | `block.settings.description` | icon-box, testimonials |
| `block.settings.heading` | `block.settings.title` | icon-box |
| `show_overlay: false` | `show_overlay: true` | image-with-text-2 |
| `content_position: "middle center"` | `content_position: "center middle"` | image-with-text-2 |
| `text_color: "light"` | `text_color: "white"` | image-with-text-2 |
| `section_item_type: "product_collection"` | `section_item_type: "product_collection_products"` | featured-collection |
| `collection` 选择器 type 写错 | 查 schema 确认 `section_item_type` 值 | 所有 data_select 字段 |
| block 数量太少（1-2）| 按本文档推荐数生成 | testimonials, brand-list, collection-list 等 |
| section 缺 `blocks`/`block_order`/`name` | 补全空对象/数组/name | 所有 section |

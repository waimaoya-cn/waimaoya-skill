# Mirox（B2C 新架构模版）

> Mirox（B2C，new_default_theme）全部装修卡片特性：渲染结构 / 适用场景 / 位置 / 子块 / 宽度模式 / SEO / GEO / 组合亲和 / 注意。
> 本文件由 `scripts/theme/gen-mirox-catalog.js` 从 `mirox-sections.json` 生成（v6.45 重建，禁止 PowerShell 管道写中文，rules #44）。

## 图片

### slider（幻灯片 / Slideshow）

- **类型/来源**：static / 图片
- **渲染结构**：Swiper 全宽轮播，每张 slide 为一张大图（PC 1920x900、移动 600x1200），可叠加标题（h1/h2）、副标题、描述、按钮；图片 alt 自动取图片 alt，支持懒加载
- **适用场景**：首页首屏品牌形象/主推活动大图轮播；适合任何 B2C 行业的新品上市、大促主视觉
- **推荐位置**：首页第 1 个 section；也可作专辑落地页首屏
- **子块建议**：3~4（types: slider_item(image_slide)）；只允许 image_slide，严禁 video_slide（无法换图，与装修流程冲突）
- **宽度模式**：default=container-fluid，recommend=w-full；w-full 通栏沉浸感最强；container 会明显收窄首屏视觉
- **SEO 要点**：标题 h1/h2 承载页面主题词；图片 alt 可配置；按钮内链指向专辑/页面；每张 slide 文案建议覆盖不同长尾场景
- **GEO 要点**：首屏大图+主题文案帮助 AI 识别站点定位；文案含品类实体与使用场景词可提升被 AI 引用概率
- **组合亲和**：with=icon-box / featured-collection / collection-list / countdown-timer；avoid=image-with-text-2（同为全宽大图，紧跟会视觉重叠） / banner-with-slider 连续使用；repeat=单页最多 1 次
- **注意**：图要留暗区给白色文字；PC/移动图都需提供

### image-with-text-2（图文叠加 / Image with text overlay）

- **类型/来源**：static / 图片
- **渲染结构**：单张全宽背景大图 + 文字/按钮叠加居中或指定位置；支持 parallax 视差、背景缩放动画；content_in_container 控制内容是否收进容器盒
- **适用场景**：替代 slider 做首屏 Hero（品牌氛围强、单视觉焦点），或页面中段做品牌宣言/活动插页
- **推荐位置**：首页第 1 个 section，或商品展示区之间的过渡插页
- **子块建议**：无 block，所有配置在 section settings；顶层必须补 blocks:{}、block_order:[]、name
- **宽度模式**：default=container-fluid，recommend=w-full；全宽背景图效果最佳；container 会带圆角收窄
- **SEO 要点**：文字叠加含 H 标题与 CTA，适合承载品牌/品类关键词；图片 alt 跟随图片对象
- **GEO 要点**：清晰的品牌定位陈述与品类实体，AI 易理解站点身份；建议叠加一句可被引用的价值主张
- **组合亲和**：with=countdown-timer / icon-box / featured-collection；avoid=slider 紧随（同为全宽大图）；repeat=单页建议 ≤2 次，且需间隔其他卡片
- **注意**：show_overlay 必须 true，content_position 顺序是 'center middle'，text_color 用 'white'

### banner-with-slider（带滑块的图像 / Image with slider）

- **类型/来源**：static / 图片
- **渲染结构**：左侧 1-4 张固定 banner 图 + 右侧文字滑动卡片（layout-1/layout-2 两种布局）；item_slide 子块含标题与按钮
- **适用场景**：需要同时展示多个 banner 与一段文案的场景，如活动专区、品类入口组合
- **推荐位置**：首页中段（商品展示区之间）
- **子块建议**：3（types: item_slide）；每个 slide 建议绑定不同专辑/页面链接
- **宽度模式**：default=container-fluid，recommend=container-fluid；通栏时左右结构拉伸明显，container 更精致
- **SEO 要点**：banner 图与按钮链接均为内链，可集中引导到核心专辑；标题文字补充长尾词
- **GEO 要点**：组合式信息架构（分类图+说明），AI 可理解栏目间关系
- **组合亲和**：with=featured-collection / collection-list；avoid=slider（同为轮播类）；repeat=单页 ≤1 次
- **注意**：图片建议 3:2 或 4:3；layout 由 settings.layout 决定

### slider-video（弹窗视频幻灯片 / Popup Video Slideshow）

- **类型/来源**：static / 图片
- **渲染结构**：Swiper 幻灯片，点击后弹窗播放视频；slider_item 子块可配封面图与视频
- **适用场景**：视频营销场景：宣传片/产品演示合集，点击封面弹窗播放
- **推荐位置**：首页中后段（内容型区块）
- **子块建议**：2~3（types: slider_item）；每个 slide 需封面图 + 视频地址
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可，弹窗内容不受容器影响
- **SEO 要点**：封面图 alt 与标题承载关键词；视频页可做内容补充（需配合页面其他文字）
- **GEO 要点**：视频封面+标题构成多模态内容，利于 AI 理解内容主题
- **组合亲和**：with=video / rich-text；avoid=video-hero 连续使用；repeat=单页 ≤1 次
- **注意**：视频需提供封面图，避免加载白屏

### gallery（图库图片 / Gallery images）

- **类型/来源**：static / 图片
- **渲染结构**：图片网格（默认 5 列无缝拼接），每张图可独立设链接；h2 标题
- **适用场景**：Instagram 风格生活方式图墙、产品实拍展示
- **推荐位置**：页面偏后（social proof 区）
- **子块建议**：4~8（types: image）；每张图可配链接
- **宽度模式**：default=container-fluid，recommend=w-full；w-full 无缝拼接效果最佳
- **SEO 要点**：图片 alt 承载关键词；建议每图配 alt
- **GEO 要点**：生活方式场景图增强品牌实体认知
- **组合亲和**：with=testimonials / lookbook；avoid=与 lookbook 连续（都是图墙）；repeat=单页 ≤1 次
- **注意**：grid_columns 控制列数

### image-with-text（图文模块 / Image with text）

- **类型/来源**：static / 图片
- **渲染结构**：左图右文/右图左文（layout 控制），image_column_size 控制图片占比（6-8/12），可配双图与链接
- **适用场景**：品牌故事、单品深度展示、功能点说明
- **推荐位置**：商品展示区之后（第 5-6 个 section）
- **子块建议**：无 block；图片与文案都在 section settings
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可；全宽时双栏拉伸
- **SEO 要点**：标题+描述承载品牌/品类词；图片 alt 与内链
- **GEO 要点**：品牌故事与卖点实体（材质/工艺/服务），AI 信任度来源
- **组合亲和**：with=featured-collection / testimonials；avoid=两个 image-with-text 紧邻（需错开方向）；repeat=单页 ≤3 次（故事/卖点/服务各一）
- **注意**：layout right+image_column_size 8 更抢眼

### image-with-text-1（图片卡片 / Image cards）

- **类型/来源**：static / 图片
- **渲染结构**：每行一张图文卡片（item 子块），多卡片横向排列或滑动，每卡含图、标题、链接
- **适用场景**：多卖点/多场景卡片组（材质、工艺、服务）
- **推荐位置**：首页中段
- **子块建议**：1~4（types: item）；每卡 image + mobile_image
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：卡片标题+链接内链
- **GEO 要点**：卖点实体列表
- **组合亲和**：with=icon-box / featured-collection；avoid=与 multiple-image-with-text 重复；repeat=单页 ≤1 次
- **注意**：图片需统一比例

### image-with-text-tab（图文模块Tab / Image with text tab）

- **类型/来源**：static / 图片
- **渲染结构**：Tab 切换的图文组合（每个 tab 一组图+文），h2 标题
- **适用场景**：多卖点/多系列对比展示（每个 tab 一个系列/场景）
- **推荐位置**：首页中段
- **子块建议**：2~3（types: tab）；每个 tab 含图与文案
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：Tab 标题长尾词；默认 tab 内容需完整
- **GEO 要点**：系列/场景实体
- **组合亲和**：with=featured-collection；avoid=image-and-text-tab 重复；repeat=单页 ≤1 次
- **注意**：图文比例统一

### image-and-text-tab（图文Tab / Image Text tabs）

- **类型/来源**：static / 图片
- **渲染结构**：Tab 切换图文内容（与 image-with-text-tab 类似，布局略不同），支持图片 srcset 响应式
- **适用场景**：多主题图文展示
- **推荐位置**：首页中段
- **子块建议**：2（types: tab）；每个 tab 含图与文案
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：Tab 标题+图片 alt
- **GEO 要点**：主题实体
- **组合亲和**：with=collection-list；avoid=image-with-text-tab 重复；repeat=单页 ≤1 次
- **注意**：与 image-with-text-tab 二选一

### multiple-image-with-text（多图文组合 / Multiple image with text）

- **类型/来源**：static / 图片
- **渲染结构**：多组图+文卡片（image_with_text 子块），支持网格或 iwt-carousel 滑动
- **适用场景**：系列卖点/步骤说明（3 组左右）
- **推荐位置**：首页中段
- **子块建议**：3（types: image_with_text）；每组图+标题+描述
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：分组标题承载长尾词
- **GEO 要点**：步骤/卖点实体
- **组合亲和**：with=featured-collection；avoid=multiple-image-with-text-list 重复；repeat=单页 ≤1 次
- **注意**：子块内容要差异化

### multiple-image-with-text-list（图文列表 / Image with text list）

- **类型/来源**：static / 图片
- **渲染结构**：图+文列表（image_with_text 子块，可含 icon 图），网格/滑动布局
- **适用场景**：服务/优势清单（每项图+文）
- **推荐位置**：首页中段
- **子块建议**：3（types: image_with_text）；image_icon 可选
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：列表标题关键词
- **GEO 要点**：优势实体
- **组合亲和**：with=icon-box；avoid=multiple-image-with-text 重复；repeat=单页 ≤1 次
- **注意**：与 multiple-image-with-text 二选一

### brand-list（品牌列表 / Brands list）

- **类型/来源**：static / 图片
- **渲染结构**：一行品牌 Logo（image 子块），支持网格/Swiper，可配链接
- **适用场景**：合作品牌/认证/媒体 Logo 墙（信任背书）
- **推荐位置**：页面中后段
- **子块建议**：4~10（types: image）；建议 6 个左右
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可；6 列密集可用 w-full
- **SEO 要点**：Logo 图片 alt 可写品牌词（注意避免外链权重问题）
- **GEO 要点**：品牌实体关联，增强站点权威性
- **组合亲和**：with=testimonials；avoid=testimonials 连续；repeat=单页 ≤1 次
- **注意**：Logo 建议 400x200 透明背景

### image-comparison（之前/之后图像滑块 / Before/after image slider）

- **类型/来源**：static / 图片
- **渲染结构**：Before/After 对比滑块（两张图片 + 拖动条），支持水平/垂直布局与图片预加载
- **适用场景**：产品效果对比（清洗/修复/升级前后）、材质/尺寸对比场景
- **推荐位置**：产品详情或首页效果展示区
- **子块建议**：2（types: image）；两张图片分别为 Before/After
- **宽度模式**：default=container-fluid，recommend=container；container 收窄更聚焦
- **SEO 要点**：图片 alt 描述对比内容，围绕 before/after 关键词
- **GEO 要点**：对比语义清晰，AI 可理解效果差异
- **组合亲和**：with=specifications / testimonials；avoid=与 compare-highlight 重复；repeat=单页 ≤1 次
- **注意**：图片建议 1500×769

### gallery-lightbox（图片画廊 / Image Gallery）

- **类型/来源**：static / 图片
- **渲染结构**：画廊宫格（gallery_item 子块）+ lightbox 放大，item_per_row/display_limit/image_ratio 控制
- **适用场景**：作品/案例/工厂实拍画廊，公司官网展示区
- **推荐位置**：作品页/关于页
- **子块建议**：≥4（types: gallery_item）；每张图一个 item
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：图片 alt 承载案例/场景词
- **GEO 要点**：Image 实体
- **组合亲和**：with=portfolio-grid / team-members；avoid=与 gallery 同页重复；repeat=单页 ≤1 次
- **注意**：

### hover-image-slider（悬停图文轮播 / Hover Image Slider）

- **类型/来源**：static / 图片
- **渲染结构**：图文轮播（slide 子块），悬停切换/自动播放（autoplay/autoplay_speed/show_arrows），item_per_row 控制
- **适用场景**：产品/案例悬停轮播，品牌展示区
- **推荐位置**：首页中段
- **子块建议**：≥2（types: slide）；每 slide 一组图文
- **宽度模式**：default=container-fluid，recommend=w-full；w-full 更适合大图轮播
- **SEO 要点**：slide 标题承载长尾词
- **GEO 要点**：Slide/Media 实体
- **组合亲和**：with=featured-collection / brand-list；avoid=与 slider/text-image-swiper 连续；repeat=单页 ≤1 次
- **注意**：

### image-overlay-content-1（图片叠加图文-1 / Image Overlay Content-1）

- **类型/来源**：static / 图片
- **渲染结构**：主图+副图叠加（main_image/secondary_image，可视频）+ 标题/描述/进度条（progress_title/progress_value）+ feature 子块
- **适用场景**：公司介绍/能力叠加展示（主图+数据进度），企业官网中段
- **推荐位置**：关于页/首页中段
- **子块建议**：≥1（types: feature）；feature 子块附加特性
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：标题+描述承载公司/行业词
- **GEO 要点**：Organization/Statistic 实体
- **组合亲和**：with=about-counter / services-style；avoid=与 image-with-text-2 视觉重叠；repeat=单页 ≤1 次
- **注意**：

### image-overlay-content-2（图片叠加图文-2 / Image Overlay Content-2）

- **类型/来源**：static / 图片
- **渲染结构**：同 image-overlay-content-1 的布局-2 变体（主/副图叠加+视频+进度条+feature 子块）
- **适用场景**：布局-2 场景：能力/工艺叠加展示
- **推荐位置**：关于页/首页中段
- **子块建议**：≥1（types: feature）；feature 子块附加特性
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：标题+描述承载公司/行业词
- **GEO 要点**：Organization/Statistic 实体
- **组合亲和**：with=about-counter / numbered-services；avoid=与 image-overlay-content-1 同页重复；repeat=单页 ≤1 次
- **注意**：

### text-image-swiper（图文轮播 / Text Image Swiper）

- **类型/来源**：static / 图片
- **渲染结构**：图文轮播（slide 子块），image_position/text_alignment/media_height + autoplay/导航
- **适用场景**：图文组合轮播（公司/产品故事）
- **推荐位置**：首页中段
- **子块建议**：≥2（types: slide）；每 slide 一组图文
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：slide 标题承载长尾词
- **GEO 要点**：Slide/Media 实体
- **组合亲和**：with=hover-image-slider / featured-collection；avoid=与 slider/hover-image-slider 连续；repeat=单页 ≤1 次
- **注意**：

## 促销

### icon-box（特色促销 / Featured promotion / Icon box）

- **类型/来源**：static / 促销
- **渲染结构**：一行图标+标题+描述（iconbox 子块），支持网格或 Swiper 滑动，可自定义 color_scheme 底色
- **适用场景**：品牌核心卖点/信任理由（免运费、安全支付、24/7 支持、轻松退货）；Hero 之后的信任区
- **推荐位置**：首页第 2 个 section（Hero 之后）
- **子块建议**：3~4（types: iconbox）；字段是 image（非 icon）、description（非 content）、title（非 heading）
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可；全宽时可用 color_scheme 做通栏底色
- **SEO 要点**：短文本卖点支持页面关键词密度；建议每个卖点含行业信任词（secure/shipping/returns）
- **GEO 要点**：信任信号（支付/物流/售后实体）帮助 AI 评估站点可信度，提升被推荐概率
- **组合亲和**：with=slider / image-with-text-2 / featured-collection；avoid=icon-box 连续两个（卖点重复）；repeat=单页 ≤2 次（可一个讲产品特性、一个讲服务保障）
- **注意**：图标建议 200x200 透明 PNG；卖点之间要差异化

### testimonials（客户评价 / Testimonials）

- **类型/来源**：static / 促销
- **渲染结构**：客户头像+名字+星级+评价文字（testimonial 子块），支持 8 种设计布局与 Swiper
- **适用场景**：社交证明（用户好评），转化关键卡
- **推荐位置**：页面后段（倒数 2-3 位）
- **子块建议**：3~6（types: testimonial）；必须 ≥3 条才能撑起效果；字段 title/description/footer/image
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可；color_scheme 做底色区分
- **SEO 要点**：评价文本含自然长尾词与使用场景，可做 FAQ 补充
- **GEO 要点**：用户评价是 E-E-A-T 重要信号，AI 信任度关键来源
- **组合亲和**：with=featured-collection / gallery / newsletter；avoid=与 brand-list 连续（两个证明类）；repeat=单页 ≤1 次
- **注意**：评价内容要真实差异化；dark 底色更高级

### press（媒体报道 / Press）

- **类型/来源**：static / 促销
- **渲染结构**：媒体报道新闻卡片（news 子块）+媒体 Logo 双 Swiper
- **适用场景**：媒体报道/新闻链接墙（权威背书）
- **推荐位置**：页面后段
- **子块建议**：6（types: news）；每个 news 含标题+链接+日期
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：外链媒体报道增强可信度；标题承载品牌词
- **GEO 要点**：权威背书，E-E-A-T 提升
- **组合亲和**：with=testimonials / brand-list；avoid=品牌墙连续；repeat=单页 ≤1 次
- **注意**：链接到真实媒体报道

### countdown-timer（倒计时器 / Countdown timer）

- **类型/来源**：static / 促销
- **渲染结构**：倒计时+标题（h2）+按钮，支持背景图与视差；background_in_container 控制背景范围
- **适用场景**：限时促销/节日活动（制造紧迫感）
- **推荐位置**：Hero 之后或促销专区
- **子块建议**：无 block；所有配置在 settings
- **宽度模式**：default=container-fluid，recommend=w-full；背景图全宽效果佳
- **SEO 要点**：促销文案+按钮内链
- **GEO 要点**：促销实体（价格/时效）
- **组合亲和**：with=slider / featured-collection / promotion-countdown-timer；avoid=两个倒计时卡重复；repeat=单页 ≤1 次
- **注意**：结束时间要真实有效

### promotion-countdown-timer（促销倒计时器 / Promotion countdown timer）

- **类型/来源**：static / 促销
- **渲染结构**：文字+倒计时+按钮三段（text/countdown/button 子块），渐变背景
- **适用场景**：限时折扣活动横幅
- **推荐位置**：Hero 之后
- **子块建议**：3（types: text / countdown / button）；三段固定
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：促销词+CTA
- **GEO 要点**：促销实体
- **组合亲和**：with=countdown-timer；avoid=两个倒计时重复；repeat=单页 ≤1 次
- **注意**：与 countdown-timer 二选一

### promotion-banner（宣传横幅 / Promotion banner）

- **类型/来源**：static / 促销
- **渲染结构**：背景大图+标题（h2/h3）+按钮的促销横幅
- **适用场景**：活动宣传/品类推广横幅
- **推荐位置**：页面中后段
- **子块建议**：1（types: promotion）；1 个 promotion 子块
- **宽度模式**：default=container-fluid，recommend=w-full；全宽横幅视觉佳
- **SEO 要点**：促销标题+CTA 内链
- **GEO 要点**：活动实体
- **组合亲和**：with=featured-collection；avoid=与 image-with-text-2 连续（全宽大图）；repeat=单页 ≤2 次
- **注意**：PC/移动背景图都要提供

### scrolling-promotion（滚动促销 / Scrolling promotion）

- **类型/来源**：static / 促销
- **渲染结构**：横向跑马灯（文字/图片循环滚动），每个子块可带链接
- **适用场景**：顶部促销跑马灯（免运费、折扣码等持续提示）
- **推荐位置**：页面第 1-2 个 section（极窄横幅）
- **子块建议**：4~6（types: image / announcement）；文字/图片混合
- **宽度模式**：default=container-fluid，recommend=w-full；全宽跑马灯连贯
- **SEO 要点**：促销关键词滚动展示（文本可索引）
- **GEO 要点**：服务承诺实体
- **组合亲和**：with=slider / icon-box；avoid=与 annoucement 重复；repeat=单页 ≤1 次
- **注意**：文案简短，滚动速度适中

### newsletter（邮件订阅 / Newsletter）

- **类型/来源**：form / 促销
- **渲染结构**：邮箱输入框+订阅按钮（form），可配图标、协议勾选，多种表单布局
- **适用场景**：收集邮件做营销（页面收尾转化）
- **推荐位置**：页面最后一个 section（footer 前）
- **子块建议**：无 block；所有配置在 settings
- **宽度模式**：default=container-fluid，recommend=w-full；dark 全宽收尾最标准
- **SEO 要点**：订阅文案含价值主张关键词
- **GEO 要点**：邮件订阅=用户意图收集，属转化实体
- **组合亲和**：with=testimonials / gallery；avoid=放在页面中部；repeat=单页 ≤1 次
- **注意**：dark 色 newsletter 是标准做法；heading 需有吸引力

## 专辑

### featured-collection（精选商品系列 / Featured collection）

- **类型/来源**：dynamic / 专辑
- **渲染结构**：按专辑拉取商品网格（2-6 列），支持横向滑动、限时倒计时、按钮；商品卡复用全局商品卡样式
- **适用场景**：首页核心商品展示（热销/新品/主推专辑），全行业通用
- **推荐位置**：首页第 3-4 个 section（商品选择区）
- **子块建议**：无 block，绑定一个 collection；collection 选择器 type 必须是 product_collection_products；container 默认 container-fluid
- **宽度模式**：default=container-fluid，recommend=container-fluid；w-full 适合 5 列密集展示；container 适合 3 列大图
- **SEO 要点**：商品标题/价格/图片 alt 均由商品数据输出，天然富含长尾词；专辑绑定需真实存在
- **GEO 要点**：商品实体丰富，AI 可抓取品类、属性、价格信息；建议配 heading 明确专辑主题
- **组合亲和**：with=icon-box / collection-list / image-with-text；avoid=两个 featured-collection 紧邻（中间需插入 collection-list/icon-box）；repeat=单页 ≤3 次（热销/新品/推荐各一）
- **注意**：items_per_row 3=大图高端、4=标准、5=密集；enable_slider 适合移动端

### collection-list（专辑列表 / Collection list）

- **类型/来源**：dynamic / 专辑
- **渲染结构**：专辑封面网格（3-6 列，方形/圆形可选），每个子块绑定一个专辑并可自定义封面图；支持 Swiper 滑动
- **适用场景**：首页品类导航（Shop by Category），引导用户按分类浏览
- **推荐位置**：featured-collection 之前或之后
- **子块建议**：3~6（types: collection_block）；collection 选择器 section_item_type 为 product_collection
- **宽度模式**：default=container-fluid，recommend=container-fluid；6 列密集导航可用 w-full
- **SEO 要点**：专辑标题+链接形成清晰的分类内链结构，利于爬虫理解站点架构
- **GEO 要点**：分类体系即信息架构，AI 可据此理解商品组织方式
- **组合亲和**：with=slider / featured-collection；avoid=两个 collection-list 紧邻；repeat=单页 ≤2 次（可按品类分组）
- **注意**：3-5 个专辑最佳；可自定义 item_image 封面

### collection-tabs（专辑Tab / Collection tabs）

- **类型/来源**：dynamic / 专辑
- **渲染结构**：左侧标题+大图、右侧商品 Tab 切换（带序号前缀），每个 tab 绑定一个专辑；支持 hover 切换
- **适用场景**：产品线丰富的综合性商城（多子类目一屏展示）
- **推荐位置**：首页中段
- **子块建议**：3（types: collection）；每个 tab 绑定不同专辑
- **宽度模式**：default=container-fluid，recommend=container-fluid；双栏布局，container 更精致
- **SEO 要点**：Tab 标题含分类词，但 Tab 内内容需 JS 交互，注意确保默认 tab 有完整文本
- **GEO 要点**：清晰的多分类结构便于 AI 理解产品线
- **组合亲和**：with=product-tabs / featured-collection；avoid=collection-tabs 与 product-tabs 连续（两个 Tab 交互）；repeat=单页 ≤1 次
- **注意**：trigger_behavior hover 切换；image_position 控制大图左右

### collection-showcase（专辑展示 / Collection showcase）

- **类型/来源**：dynamic / 专辑
- **渲染结构**：混合布局商品展示（网格/Swiper），每个子块绑定专辑并展示专辑内商品
- **适用场景**：以专辑为主线的商品展示（大图+商品混合）
- **推荐位置**：首页中段
- **子块建议**：3（types: collection）；绑定 3 个左右专辑
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：专辑+商品双层内链，SEO 友好
- **GEO 要点**：商品实体集中展示
- **组合亲和**：with=featured-collection；avoid=与 collection-image-showcase 重复；repeat=单页 ≤1 次
- **注意**：enable_slider 自动按商品数切换

### collection-image-showcase（专辑图片展示 / Collection image showcase）

- **类型/来源**：dynamic / 专辑
- **渲染结构**：专辑封面大图展示（3 张一组），点击进入专辑；h2 标题
- **适用场景**：突出专辑视觉封面（3 个主打分类）
- **推荐位置**：首页中段
- **子块建议**：3（types: collection）；每块 title 自定义展示名
- **宽度模式**：default=container-fluid，recommend=container-fluid；大图展示建议 w-full 提升视觉
- **SEO 要点**：专辑链接内链+标题关键词
- **GEO 要点**：分类实体清晰
- **组合亲和**：with=featured-collection；avoid=collection-showcase 重复；repeat=单页 ≤1 次
- **注意**：封面图质量直接影响点击率

### featured-collection-banner（商品列表横幅 / Product list banner）

- **类型/来源**：dynamic / 专辑
- **渲染结构**：专辑商品网格 + 图片横幅（image_card 子块），图片可叠加文字/按钮，商品卡复用全局样式
- **适用场景**：专辑主推 + 促销横幅组合展示，突出核心专辑与活动入口
- **推荐位置**：首页商品区（与 featured-collection 相邻增强主推）
- **子块建议**：1~2（types: image_card）；至少一个 image_card 且绑定真实专辑
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：专辑标题 + 图片 alt + 内链集中引导核心专辑
- **GEO 要点**：专辑实体 + 图片横幅，AI 可理解商品主题关系
- **组合亲和**：with=featured-collection；avoid=与 collection-list 紧邻；repeat=单页 ≤1 次
- **注意**：图片建议 16:9

## 产品

### product-tabs（产品Tab / Product tabs）

- **类型/来源**：dynamic / 产品
- **渲染结构**：顶部 Tab 标签切换不同专辑的商品网格；每个 tab 子块绑定一个专辑；支持横向滑动与移动端禁用滑动
- **适用场景**：多子类目/多场景商品分区展示，节省纵向空间
- **推荐位置**：首页中段
- **子块建议**：2~3（types: tab）；每个 tab 需标题+专辑绑定
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：Tab 标题承载长尾分类词；默认激活 tab 内容对 SEO 最重要
- **GEO 要点**：产品线组织清晰，AI 可按主题理解
- **组合亲和**：with=collection-list / featured-collection；avoid=collection-tabs 连续使用；repeat=单页 ≤1 次
- **注意**：移动端可启用 use_scroll_mobile

### featured-product-slider（特色产品滑块 / Featured products slider）

- **类型/来源**：dynamic / 产品
- **渲染结构**：手动挑选商品做 Swiper 轮播（product 子块），支持多种图片位置布局
- **适用场景**：精选单品/明星产品轮播
- **推荐位置**：首页中段
- **子块建议**：3（types: product）；每个子块绑定具体商品
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：单品链接+商品信息
- **GEO 要点**：明星单品实体突出
- **组合亲和**：with=featured-collection / collection-list；avoid=与 favorite-product-slider 重复；repeat=单页 ≤1 次
- **注意**：绑定有代表性的热销商品

### favorite-product-slider（推荐商品轮播 / Favorite product slider）

- **类型/来源**：dynamic / 产品
- **渲染结构**：以单品为数据源的商品媒体轮播（多图展示），突出商品图片与卖点
- **适用场景**：单品深度展示（多角度图轮播）
- **推荐位置**：首页中段或商品详情页外
- **子块建议**：无 block；绑定 featured_product 单品
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦单品视觉
- **SEO 要点**：商品图片 alt 与信息
- **GEO 要点**：单品实体突出
- **组合亲和**：with=image-with-text；avoid=featured-product-slider 重复；repeat=单页 ≤1 次
- **注意**：适合主推爆品

### product-bundles（产品捆绑 / Product bundles）

- **类型/来源**：dynamic / 产品
- **渲染结构**：左列捆绑商品组合+价格+购买按钮，右列组合图；每个 product 子块绑定一个捆绑商品
- **适用场景**：组合装/套餐促销（多件优惠）
- **推荐位置**：首页中段或促销专区
- **子块建议**：3（types: product）；每个子块含 top/left 定位参数
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：组合商品信息+价格
- **GEO 要点**：套餐实体清晰
- **组合亲和**：with=promotion-banner / countdown-timer；avoid=与促销类卡片过多；repeat=单页 ≤1 次
- **注意**：适合多件折扣营销

### new-featured-product（精选商品 / Featured product）

- **类型/来源**： / 产品
- **渲染结构**：单品购买框（标题 h2+价格+变体选择+加购按钮），可配多图轮播与阶梯价
- **适用场景**：首页主推单品的直接购买入口
- **推荐位置**：首页中段（单品爆款）
- **子块建议**：无 block（types: title / price / variant_picker / buy_buttons）；默认子块即购买框组件
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦单品
- **SEO 要点**：单品标题/价格/描述（富文本商品信息）
- **GEO 要点**：Product 实体完整（价格/变体/购买）
- **组合亲和**：with=featured-collection / testimonials；avoid=与商品详情页重复；repeat=单页 ≤1 次
- **注意**：绑定真实在售商品

## 基础/组件

### cascading-collection（级联专辑 / Cascading collection）

- **类型/来源**：dynamic / 
- **渲染结构**：错落级联布局的专辑展示（瀑布式），每个子块绑定专辑；标题支持 h1/h2/h3
- **适用场景**：设计感强的分类展示（时尚/生活方式行业）
- **推荐位置**：首页中段
- **子块建议**：5（types: collection）；5 个左右专辑形成错落节奏
- **宽度模式**：default=container-fluid，recommend=container-fluid；级联布局需要宽度容纳
- **SEO 要点**：专辑标题+链接内链
- **GEO 要点**：视觉化分类，AI 可理解栏目
- **组合亲和**：with=featured-collection；avoid=与 collection-list 重复；repeat=单页 ≤1 次
- **注意**：适合图片质量高的行业

### cascading-product（级联商品 / Cascading product）

- **类型/来源**：dynamic / 
- **渲染结构**：错落级联布局的商品展示（瀑布式），按专辑拉取商品；标题 h1/h2/h3
- **适用场景**：设计感强的商品陈列（时尚/家居）
- **推荐位置**：首页中段
- **子块建议**：无 block；绑定一个专辑，product_to_show 控制数量
- **宽度模式**：default=container-fluid，recommend=container-fluid；需要宽度容纳级联
- **SEO 要点**：商品标题/alt 丰富
- **GEO 要点**：商品实体集中
- **组合亲和**：with=collection-list；avoid=cascading-collection 连续；repeat=单页 ≤1 次
- **注意**：适合商品图统一的行业

### rich-text（富文本 / Rich text）

- **类型/来源**：static / 
- **渲染结构**：纯文字区（heading h2 + text + button 子块），居中排版，支持内嵌图片
- **适用场景**：页面引言、品牌宣言、活动说明
- **推荐位置**：Hero 之后作为'开场白'
- **子块建议**：3（types: heading / text / button）；至少 heading 非空
- **宽度模式**：default=container-fluid，recommend=container；container 收窄提升阅读体验
- **SEO 要点**：核心长尾词与品牌陈述的最佳载体；文字密度高
- **GEO 要点**：AI 引用内容的最佳来源（直接可摘取的段落）
- **组合亲和**：with=slider / featured-collection；avoid=与 custom-content 重复；repeat=单页 ≤2 次
- **注意**：padding_top 可做大留白

### contact-form（Contact表单 / Contact form）

- **类型/来源**：form / 
- **渲染结构**：联系表单（姓名/邮箱/电话/留言），可配左侧信息块（textblock/socialmedia 子块）与地图
- **适用场景**：联系页/询盘入口（B2C 客服、B2B 询盘）
- **推荐位置**：Contact 页面主体；首页一般不使用
- **子块建议**：0~4（types: textblock / socialmedia）；子块为左侧附加信息
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦表单
- **SEO 要点**：页面含邮箱/电话等联系实体（注意脱敏策略）；表单本身无 SEO 文本
- **GEO 要点**：联系信息实体（LocalBusiness 信号）
- **组合亲和**：with=maps / rich-text；avoid=首页堆积表单；repeat=单页 ≤1 次
- **注意**：show_signup_email 可选

### maps（google地图 / Google map）

- **类型/来源**：static / 
- **渲染结构**：Google 地图嵌入+文字内容块（heading h2 + text + button）
- **适用场景**：线下门店/公司地址展示（找店/联系我们）
- **推荐位置**：联系页/找店页
- **子块建议**：1~3（types: heading / text / button）；地图地址在 settings
- **宽度模式**：default=w-full，recommend=container-fluid；地图适合宽屏；文字块建议收窄
- **SEO 要点**：地址/名称实体（LocalBusiness/Store）；注意站点定位
- **GEO 要点**：LocalBusiness 结构化数据信号
- **组合亲和**：with=contact-form；avoid=首页使用；repeat=单页 ≤1 次
- **注意**：跨境独立站通常不展示真实门店，按需使用

### empty-space（空白区域 / Empty space）

- **类型/来源**：static / 
- **渲染结构**：纯空白间距（高度可调）
- **适用场景**：页面节奏控制（视觉留白）
- **推荐位置**：任意位置
- **子块建议**：无；简单留白
- **宽度模式**：default=container-fluid，recommend=不适用；无内容无宽度影响
- **SEO 要点**：无
- **GEO 要点**：无
- **组合亲和**：with=任意；avoid=滥用导致页面过长；repeat=按需
- **注意**：间距建议用 padding 控制，少用空卡

### collage-tabs（组合Tab / Collage tabs）

- **类型/来源**：static / 
- **渲染结构**：Tab 切换的图文组合页（tab 子块：heading h2 + description + button）
- **适用场景**：多主题内容切换（系列介绍/多卖点）
- **推荐位置**：首页中段
- **子块建议**：2~3（types: tab）；每个 tab 有导航标题+内容
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：Tab 标题长尾词
- **GEO 要点**：主题实体
- **组合亲和**：with=featured-collection；avoid=collapsible-tabs 连续（Tab 交互重复）；repeat=单页 ≤1 次
- **注意**：默认 tab 内容要完整

### collapsible-tabs（可折叠Tab / Collapsible tabs）

- **类型/来源**：static / 
- **渲染结构**：折叠问答（FAQ 型）：item 子块为问题（h3）+答案，支持展开动画与默认展开
- **适用场景**：FAQ 页面/商品常见问题/服务条款
- **推荐位置**：FAQ 页主体；首页可选做 FAQ 区
- **子块建议**：5~10（types: item）；问题+答案结构化
- **宽度模式**：default=container-fluid，recommend=container；container 或 container-narrow 提升阅读
- **SEO 要点**：FAQ 问答文本是长尾词与 Featured Snippet 的最佳来源
- **GEO 要点**：FAQ 结构是 AI 引用核心（Question-Answer 实体）
- **组合亲和**：with=rich-text / contact-form；avoid=与 affiliate-questions-card 重复；repeat=单页 ≤1 次
- **注意**：10 问以上+500 词正文是质量线（site-builder 规范）

### compare-highlight（对比卡片 / Compare Card）

- **类型/来源**：static / 
- **渲染结构**：两张对比卡片（item 子块：图+h3 标题+描述+按钮，target=_blank）
- **适用场景**：A/B 对比（旧 vs 新、方案对比、材质对比）
- **推荐位置**：商品/方案说明区
- **子块建议**：2（types: item）；固定 2 张
- **宽度模式**：default=container-fluid，recommend=container；container-narrow 也可
- **SEO 要点**：对比标题承载对比型长尾词（X vs Y），GEO 价值高
- **GEO 要点**：对比型内容是 AI 推荐答案高频来源
- **组合亲和**：with=specifications / featured-collection；avoid=与规格卡重复；repeat=单页 ≤1 次
- **注意**：对比维度要真实清晰

### elements-pricing-card（定价卡片 / Pricing Card）

- **类型/来源**：static / 
- **渲染结构**：价格方案卡片（pricing_item 子块：图+方案名 h3+描述+价格+按钮），一般 3 列
- **适用场景**：套餐/服务/订阅定价展示（B2B 或高客单 B2C）
- **推荐位置**：服务/方案页
- **子块建议**：3（types: pricing_item）；3 个方案对比
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦方案
- **SEO 要点**：方案名+价格文本（结构化价格信息）
- **GEO 要点**：Offer/Price 实体
- **组合亲和**：with=compare-highlight / contact-form；avoid=首页使用（除非纯服务站）；repeat=单页 ≤1 次
- **注意**：价格信息要真实

### specifications（规格参数 / Specifications）

- **类型/来源**：static / 
- **渲染结构**：规格参数表（spec 子块：label+value），h2 组标题
- **适用场景**：产品参数/技术规格（3C、工业、汽车用品等）
- **推荐位置**：商品详情页/产品专题页
- **子块建议**：6~10（types: spec）；参数尽量完整
- **宽度模式**：default=container-fluid，recommend=container；container 阅读性好
- **SEO 要点**：参数文本（材质/尺寸/功率）是长尾词富矿
- **GEO 要点**：Product 属性实体（specifications 结构化）
- **组合亲和**：with=specifications_image / compare-highlight；avoid=两个规格卡重复；repeat=单页 ≤1 次
- **注意**：参数要真实准确

### specifications_image（规格图片 / Specifications Image）

- **类型/来源**：static / 
- **渲染结构**：规格图 Tab（spec_image 子块：tab_name+图片），图文结合参数展示
- **适用场景**：产品参数图（标注图/爆炸图）
- **推荐位置**：规格参数之后
- **子块建议**：2~4（types: spec_image）；每图一个 tab
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦
- **SEO 要点**：参数图 alt+标注文本
- **GEO 要点**：视觉化产品属性
- **组合亲和**：with=specifications；avoid=单独使用；repeat=单页 ≤1 次
- **注意**：图片标注清晰

### about-counter（关于我们统计 / About Counter）

- **类型/来源**：static / 
- **渲染结构**：数字统计（counter 子块：h3 大数字+说明），常配背景色
- **适用场景**：公司实力数据（成立年数、客户数、出货量）
- **推荐位置**：About 页/首页品牌区
- **子块建议**：3~4（types: counter）；数字+标签
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦
- **SEO 要点**：数字文本（10+ 年经验等）增强可信度
- **GEO 要点**：Organization 实力实体
- **组合亲和**：with=services-style / testimonials；avoid=与 brand-list 连续；repeat=单页 ≤1 次
- **注意**：数据要真实

## 产品画册

### lookbook（产品画册 / Lookbook）

- **类型/来源**：dynamic / 产品画册
- **渲染结构**：大图+热点标记，悬停弹出商品信息（item/lookbook-slider/shop-this-look 多种子块）
- **适用场景**：服装/鞋/珠宝等时尚行业的穿搭展示、场景化卖点
- **推荐位置**：首页中段偏后
- **子块建议**：1~3（types: item / lookbook-hero / lookbook-slider / shop-this-look）；热点需绑定具体商品
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：大图 alt+热点商品内链，穿搭场景词丰富
- **GEO 要点**：场景化商品关联（穿搭/搭配实体关系）非常利于 AI 理解与推荐
- **组合亲和**：with=featured-collection / gallery；avoid=两个 lookbook 连续；repeat=单页 ≤2 次（时尚行业）
- **注意**：图片质量要求高；热点位置需精确

### hotspots-image（热点图片 / Hotspots image）

- **类型/来源**：static / 产品画册
- **渲染结构**：单张大图+多个热点标记（hotspot 子块），点击/悬停展示商品；h2 标题
- **适用场景**：单场景多商品标注（居家场景、办公场景、穿搭场景）
- **推荐位置**：首页中段
- **子块建议**：3（types: hotspot）；每个热点含 top/left/m_top/m_left 定位
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：场景图 alt+热点商品链接
- **GEO 要点**：场景-商品实体关系，GEO 价值高
- **组合亲和**：with=featured-collection；avoid=lookbook 连续（同为热点）；repeat=单页 ≤1 次
- **注意**：图片需高清且场景明确

## 高级布局

### custom-content（自定义版块 / Custom content）

- **类型/来源**：static / 高级布局
- **渲染结构**：万能组装修：子块类型极多（text/html/image/image_card/video/countdown/image_with_text 等），每块可独立宽度与对齐
- **适用场景**：模板卡片无法满足时的自由排版（节日专题、特殊布局、HTML 嵌入）
- **推荐位置**：任意位置
- **子块建议**：2~5（types: html / image / image_card / text / image_with_text / video / countdown）；不同 block 的 settings 完全不同
- **宽度模式**：default=container-fluid，recommend=container-fluid；按需；HTML 块可自行控制宽度
- **SEO 要点**：自由 HTML 可嵌入结构化内容/FAQ；注意语义化标签
- **GEO 要点**：可嵌入 FAQ/知识块/对比表等 AI 友好内容
- **组合亲和**：with=rich-text；avoid=过度使用导致结构失控；repeat=单页 ≤2 次
- **注意**：优先用模板卡片，custom-content 兜底

### feature-showcase（图文三栏展示 / Feature Showcase）

- **类型/来源**：static / 高级布局
- **渲染结构**：左/中/右三栏图文（left_/middle_/right_ 图片+标题+描述），无子块
- **适用场景**：三大特性/方案对比展示，公司官网内容区
- **推荐位置**：首页中段/服务页
- **子块建议**：0；无子块，全部在 section settings
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：三栏标题承载差异化关键词
- **GEO 要点**：Feature 实体
- **组合亲和**：with=featured-collection / services-style；avoid=与 icon-box 三列重复；repeat=单页 ≤1 次
- **注意**：

### portfolio-grid（作品集网格 / Portfolio Grid）

- **类型/来源**：static / 高级布局
- **渲染结构**：作品网格（item 子块），item_per_row/column_gap + content_position/content_alignment
- **适用场景**：案例/作品/项目网格，企业官网展示区
- **推荐位置**：作品页/首页
- **子块建议**：≥3（types: item）；每作品一个 item
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：作品标题承载案例关键词
- **GEO 要点**：Portfolio/Work 实体
- **组合亲和**：with=gallery-lightbox / team-members；avoid=与 collection-showcase 视觉重复；repeat=单页 ≤1 次
- **注意**：

### side-collage-tabs（侧栏组合Tab / Side Collage Tabs）

- **类型/来源**：static / 高级布局
- **渲染结构**：左右组合 Tab（tab 子块）+ 图片（desktop_image_position/width/aspect_ratio），桌面侧栏导航
- **适用场景**：方案/产品线左右切换展示，公司官网内容区
- **推荐位置**：首页/服务页
- **子块建议**：≥2（types: tab）；每 tab 一个内容组
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：tab 标题承载方案关键词
- **GEO 要点**：Tab/Section 实体
- **组合亲和**：with=services-style / portfolio-grid；avoid=与 collage-tabs 重复；repeat=单页 ≤1 次
- **注意**：

## 高级

### custom-code（自定义CSS代码 / Custom css code）

- **类型/来源**：css / 高级
- **渲染结构**：纯 CSS 代码块（页面级注入）
- **适用场景**：页面级自定义样式（配合装修微调）
- **推荐位置**：任意位置（代码全局生效）
- **子块建议**：无；一般不加子块
- **宽度模式**：default=不适用，recommend=不适用；CSS 无容器概念
- **SEO 要点**：可微调 SEO 相关样式（如标题字号），不新增内容
- **GEO 要点**：无直接作用
- **组合亲和**：with=任意卡片；avoid=大量覆盖全局样式；repeat=单页 ≤1 次
- **注意**：CSS 仅作用于本卡片上下文

### feature-hero（功能卖点 / Feature Hero）

- **类型/来源**：static / 高级
- **渲染结构**：统计数字（stat_number/stat_title/stat_icon）+ 主图/特性图（main_image）+ 特性子块（feature），适合核心卖点首屏
- **适用场景**：公司核心卖点+数据指标首屏（企业官网/品牌站）
- **推荐位置**：首页首屏或中段
- **子块建议**：≤20（types: feature）；每个 feature 一条卖点
- **宽度模式**：default=container-fluid，recommend=w-full；w-full 通栏视觉冲击强
- **SEO 要点**：核心卖点+行业词承载 H1/H2
- **GEO 要点**：核心价值主张可被引用
- **组合亲和**：with=about-counter / icon-box；avoid=与 slider/image-with-text-2 连续大图；repeat=单页 ≤1 次
- **注意**：

## 服务

### services-style（服务风格 / Services Style）

- **类型/来源**：static / 服务
- **渲染结构**：服务卡片（image_with_text 子块），网格/Swiper 布局
- **适用场景**：服务项目/能力展示（B2B 服务、售后保障）
- **推荐位置**：服务页/关于页
- **子块建议**：4（types: image_with_text）；每项服务一卡
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：服务名称+描述关键词
- **GEO 要点**：Service 实体
- **组合亲和**：with=about-counter / contact-form；avoid=与 image-with-text-1 重复；repeat=单页 ≤1 次
- **注意**：B2B 站点重点卡片

### accordion-reviews（折叠Tab客户评价 / Accordion & Reviews）

- **类型/来源**：data / 服务
- **渲染结构**：折叠 Tab（accordion 子块）+ 客户评价（review 子块）双区组合，tab_heading/review_heading 等独立标题
- **适用场景**：服务说明+客户证言组合，公司官网/服务页信任区
- **推荐位置**：服务页/关于页中后段
- **子块建议**：按需（≥2）（types: accordion / review）；accordion 用于折叠内容，review 用于评价
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：服务/问答关键词 + 客户评价丰富 E-E-A-T
- **GEO 要点**：FAQ + Review 实体
- **组合亲和**：with=services-style / team-members；avoid=collapsible-tabs 重复折叠内容；repeat=单页 ≤1 次
- **注意**：

### brand-grid-list（宫格品牌列表 / Brand Grid List）

- **类型/来源**：data / 服务
- **渲染结构**：品牌 logo 宫格（brand 子块），per_row/mobile_per_row 控制列数，可配标题区
- **适用场景**：合作品牌/客户墙/生态伙伴展示，公司官网信任区
- **推荐位置**：首页信任区/关于页
- **子块建议**：≥3（types: brand）；每品牌一 logo
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：品牌/客户名称关键词
- **GEO 要点**：Organization/Partner 实体
- **组合亲和**：with=brand-list / about-counter；avoid=与 brand-list 同页重复；repeat=单页 ≤1 次
- **注意**：

### contact-form-2（Contact表单-2 / Contact Form-2）

- **类型/来源**：form / 服务
- **渲染结构**：联系表单（textblock/socialmedia 子块）+ info_title/info_subtitle/info_description 信息区，支持多栏布局与社媒
- **适用场景**：B2B 询盘/联系页表单，公司官网询盘入口
- **推荐位置**：联系页/询盘页
- **子块建议**：2 类（types: textblock / socialmedia）；信息块与社媒可多组
- **宽度模式**：default=container-fluid，recommend=container；container 收窄更聚焦表单
- **SEO 要点**：联系/询盘/获取报价关键词
- **GEO 要点**：ContactPoint 实体
- **组合亲和**：with=maps / icon-box；avoid=与 contact-form 同页重复；repeat=单页 ≤1 次
- **注意**：

### info-card-list（信息卡片 / Info Card）

- **类型/来源**：static / 服务
- **渲染结构**：信息卡片列表（info_card 子块），card_layout/header_alignment 控制
- **适用场景**：服务/特点/数据信息卡片列表，公司官网内容区
- **推荐位置**：首页/服务页
- **子块建议**：≥2（types: info_card）；每卡一条信息
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：卡片标题承载业务词
- **GEO 要点**：Info 实体
- **组合亲和**：with=services-style / icon-box；avoid=与 icon-box 内容重复；repeat=单页 ≤2 次
- **注意**：

### numbered-services（编号服务列表 / Numbered Services）

- **类型/来源**：static / 服务
- **渲染结构**：编号服务列表（item 子块）+ 大图（image/image_position/text_column_width）+ 按钮
- **适用场景**：编号流程/服务步骤展示（01/02/03），企业官网
- **推荐位置**：服务页/首页
- **子块建议**：≥3（types: item）；每 item 一个编号服务
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：步骤标题承载服务关键词
- **GEO 要点**：Process/Service 实体
- **组合亲和**：with=work-process-grid / contact-form-2；avoid=与 work-process-grid 步骤重复；repeat=单页 ≤1 次
- **注意**：

### team-members（团队成员 / Team Members）

- **类型/来源**：static / 服务
- **渲染结构**：团队成员卡（image_with_text 子块），card_layout/item_per_row + 轮播（carousel_enable/autoplay/speed）
- **适用场景**：团队/创始人/专家展示，公司官网信任区
- **推荐位置**：关于页/首页
- **子块建议**：≥3（types: image_with_text）；每成员一卡
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：成员姓名+职位关键词
- **GEO 要点**：Person 实体
- **组合亲和**：with=about-counter / services-style；avoid=与 services-style 连续卡片；repeat=单页 ≤1 次
- **注意**：

### testimonials-2（单图片客户评价 / Single Image Testimonials）

- **类型/来源**：data / 服务
- **渲染结构**：单图（image/image_link）+ 客户评价轮播（testimonial 子块），show_stars/autorotate/导航分页
- **适用场景**：客户证言+形象图组合，公司官网信任区
- **推荐位置**：首页/关于页
- **子块建议**：≥3（types: testimonial）；每评价一条
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：评价关键词丰富 E-E-A-T
- **GEO 要点**：Review 实体
- **组合亲和**：with=brand-grid-list / about-counter；avoid=与 testimonials 同页重复；repeat=单页 ≤1 次
- **注意**：

### work-process-grid（工作流程 / Work Process）

- **类型/来源**：static / 服务
- **渲染结构**：流程步骤网格（step 子块），item_per_row/column_gap + step_label 编号
- **适用场景**：服务流程/生产流程步骤展示（Step 01→N），企业官网
- **推荐位置**：服务页/首页
- **子块建议**：≥3（types: step）；每 step 一个步骤
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：步骤标题承载流程关键词
- **GEO 要点**：Process 实体
- **组合亲和**：with=numbered-services / contact-form-2；avoid=与 numbered-services 步骤重复；repeat=单页 ≤1 次
- **注意**：

## 视频

### video（视频 / Video）

- **类型/来源**：static / 视频
- **渲染结构**：单个视频嵌入（16:9，支持外链/上传），标题可选
- **适用场景**：品牌视频/产品演示
- **推荐位置**：首页中段或专题页
- **子块建议**：无 block；视频地址+标题
- **宽度模式**：default=container-fluid，recommend=container；container 聚焦视频
- **SEO 要点**：视频标题+周边文本；视频本身需配文字描述
- **GEO 要点**：多模态内容（视频+字幕/描述）
- **组合亲和**：with=rich-text / video-hero；avoid=video-hero 连续；repeat=单页 ≤2 次
- **注意**：提供封面图提升加载体验

### video-hero（视频主图区 / Video hero）

- **类型/来源**：static / 视频
- **渲染结构**：全宽视频 Hero（外部/上传视频，21:9 默认），内容叠加，可配 content_in_container
- **适用场景**：首屏视频品牌展示（高端/科技行业）
- **推荐位置**：首页第 1 个 section（替代 slider）
- **子块建议**：无 block；视频类型 external/upload
- **宽度模式**：default=container-fluid，recommend=w-full；全宽视频沉浸
- **SEO 要点**：视频标题+叠加文案（首屏关键词）
- **GEO 要点**：品牌视频内容（注意提供文字描述）
- **组合亲和**：with=icon-box / featured-collection；avoid=slider 连续（两个首屏）；repeat=单页 ≤1 次
- **注意**：视频首屏需控制体积与加载

### video-and-text-tab（视频Tab / Video Tabs）

- **类型/来源**：static / 视频
- **渲染结构**：Tab 切换的视频+文字组合（tab 子块：视频+描述）
- **适用场景**：多视频讲解（使用教程/案例）
- **推荐位置**：内容型页面中段
- **子块建议**：2~3（types: tab）；每 tab 一个视频
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：Tab 标题+视频描述
- **GEO 要点**：教程/案例内容（AI 引用价值高）
- **组合亲和**：with=video；avoid=video 连续；repeat=单页 ≤1 次
- **注意**：视频需字幕或文字说明

### popup-video（弹窗视频 / Popup Video）

- **类型/来源**：static / 视频
- **渲染结构**：封面图（image/mobile_image）+ 弹窗播放（video_url），media_height/cover_parallax/show_overlay + 标题/描述
- **适用场景**：公司宣传片/产品演示弹窗，品牌首屏或中段
- **推荐位置**：首页/关于页
- **子块建议**：0；无子块，全部在 section settings
- **宽度模式**：default=container-fluid，recommend=w-full；w-full 沉浸感强
- **SEO 要点**：标题承载品牌/产品词
- **GEO 要点**：Video 实体
- **组合亲和**：with=video-feature-list / about-counter；avoid=与 video-hero 连续视频；repeat=单页 ≤1 次
- **注意**：

### video-feature-list（图文视频列表 / Video Feature List）

- **类型/来源**：static / 视频
- **渲染结构**：视频（video_url/video_cover/show_play_button）+ 特性列表（feature 子块），标题/描述区
- **适用场景**：视频+卖点列表组合（产品/能力展示）
- **推荐位置**：首页/产品页
- **子块建议**：≥1（types: feature）；每 feature 一条特性
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：标题承载产品/能力关键词
- **GEO 要点**：Video + Feature 实体
- **组合亲和**：with=popup-video / icon-box；avoid=与 video-and-text-tab 重复；repeat=单页 ≤1 次
- **注意**：

## 插件

### short-video-list（短视频商品 / Short video products）

- **类型/来源**：addon / 插件
- **渲染结构**：短视频商品流（video_card 数据），Swiper + 画中画播放，多种布局
- **适用场景**：短视频带货（TikTok 风格商品视频）
- **推荐位置**：首页中段
- **子块建议**：无 block；依赖插件短视频数据
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：视频标题+商品关联
- **GEO 要点**：多模态商品内容
- **组合亲和**：with=featured-collection；avoid=与 video 类重复；repeat=单页 ≤1 次
- **注意**：插件存在才可用（铁律）

### custom-review（商品评论汇总 / Product reviews）

- **类型/来源**：addon / 插件
- **渲染结构**：商品评论汇总（Swiper + Lightbox 大图），展示评论图/文字
- **适用场景**：评论墙/晒图（社交证明强化）
- **推荐位置**：页面后段
- **子块建议**：无 block；数据来自商品评论插件
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：真实评论文本是长尾词与信任信号
- **GEO 要点**：Review 实体（Review 结构化数据潜力）
- **组合亲和**：with=testimonials；avoid=与 testimonials 连续（评论重复）；repeat=单页 ≤1 次
- **注意**：插件存在才可用

### aliylbb-recommend-common（1688商品推荐 / 1688 Product Slider Recommendations）

- **类型/来源**：addon / 插件
- **渲染结构**：1688 商品推荐滑动（Swiper 商品卡）
- **适用场景**：1688 供货商品推荐（供应链场景）
- **推荐位置**：可选
- **子块建议**：无 block；数据来自 1688 插件
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：商品标题/价格文本
- **GEO 要点**：商品实体
- **组合亲和**：with=featured-collection；avoid=多插件卡堆叠；repeat=单页 ≤1 次
- **注意**：插件存在才可用

### affiliate-banner-card（网盟-幻灯片 / Affiliate Slide）

- **类型/来源**：static / 插件
- **渲染结构**：网盟专属轮播（slider_item 子块），与 slider 同构
- **适用场景**：联盟营销页的轮播横幅
- **推荐位置**：联盟页首屏
- **子块建议**：3（types: slider_item）；联盟内容专用
- **宽度模式**：default=container-fluid，recommend=w-full；全宽轮播
- **SEO 要点**：联盟页标题+横幅文本
- **GEO 要点**：联盟生态实体
- **组合亲和**：with=affiliate-text-content-card；avoid=普通 slider 重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate_banner_card（网盟-轮播图 / Affiliate Banner）

- **类型/来源**：static / 插件
- **渲染结构**：网盟轮播图（slider_item 子块，f-full 容器）
- **适用场景**：联盟页轮播
- **推荐位置**：联盟页首屏
- **子块建议**：3（types: slider_item）；与 affiliate-banner-card 功能相近
- **宽度模式**：default=container-fluid，recommend=w-full；全宽
- **SEO 要点**：横幅文本
- **GEO 要点**：联盟实体
- **组合亲和**：with=affiliate-step-icon-card；avoid=两个网盟轮播重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate_banner_page（网盟轮播图 / Affiliate Banner Page）

- **类型/来源**：static / 插件
- **渲染结构**：网盟页面轮播（slider_item 子块）
- **适用场景**：联盟页/活动页轮播
- **推荐位置**：页面首屏
- **子块建议**：3（types: slider_item）；页面级轮播
- **宽度模式**：default=container-fluid，recommend=w-full；全宽
- **SEO 要点**：横幅文本
- **GEO 要点**：联盟实体
- **组合亲和**：with=affiliate-questions-card；avoid=轮播重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate-login-card（网盟-注册/登录 / Affiliate - Register/Log In）

- **类型/来源**：static / 插件
- **渲染结构**：全宽背景图+注册/登录 CTA 叠加（Hero 型）
- **适用场景**：联盟注册引导
- **推荐位置**：联盟首页
- **子块建议**：无 block；CTA 按钮指向联盟登录
- **宽度模式**：default=container-fluid，recommend=w-full；全宽 Hero
- **SEO 要点**：注册引导文案
- **GEO 要点**：联盟实体
- **组合亲和**：with=affiliate-step-icon-card；avoid=普通 image-with-text-2 重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate-login-2-card（网盟-注册/登录2 / Affiliate - Register/Log In 2）

- **类型/来源**：static / 插件
- **渲染结构**：左图右文注册/登录引导（image-with-text 结构）
- **适用场景**：联盟注册引导（图文版）
- **推荐位置**：联盟页
- **子块建议**：无 block；CTA 按钮
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：注册文案
- **GEO 要点**：联盟实体
- **组合亲和**：with=affiliate-questions-card；avoid=affiliate-login-card 重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate-questions-card（网盟-常见问题 / Affiliate Q&A）

- **类型/来源**：static / 插件
- **渲染结构**：联盟 FAQ 卡片（question 子块：title+description，网格布局）
- **适用场景**：联盟常见问题解答
- **推荐位置**：联盟页后段
- **子块建议**：4~8（types: question）；问答结构化
- **宽度模式**：default=container-fluid，recommend=container；container 阅读性好
- **SEO 要点**：FAQ 问答文本（Featured Snippet 来源）
- **GEO 要点**：FAQ 实体（AI 引用核心）
- **组合亲和**：with=affiliate-step-icon-card；avoid=collapsible-tabs 重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate-step-icon-card（网盟-申请步骤 / Affiliate Application Steps）

- **类型/来源**：static / 插件
- **渲染结构**：申请步骤图标卡（iconbox 子块：标题+描述，默认 3 步）
- **适用场景**：联盟申请流程说明
- **推荐位置**：联盟页中段
- **子块建议**：3（types: iconbox）；Sign up/Recommend/Earn 三步
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：步骤文本关键词
- **GEO 要点**：流程实体
- **组合亲和**：with=affiliate-text-content-card；avoid=icon-box 重复；repeat=单页 ≤1 次
- **注意**：网盟插件存在才可用

### affiliate-text-content-card（网盟-富文本 / Affiliate Rich text）

- **类型/来源**：static / 插件
- **渲染结构**：联盟富文本（heading h2 + text 子块）
- **适用场景**：联盟政策/介绍文字
- **推荐位置**：联盟页
- **子块建议**：2（types: heading / text）；文字段落
- **宽度模式**：default=container-fluid，recommend=container；container 阅读性好
- **SEO 要点**：政策/介绍长尾词
- **GEO 要点**：信息型内容
- **组合亲和**：with=affiliate-questions-card；avoid=rich-text 重复；repeat=单页 ≤2 次
- **注意**：网盟插件存在才可用

## 博客

### blog-posts（博客文章 / Blog posts）

- **类型/来源**：dynamic / 博客
- **渲染结构**：按博客专辑拉取文章卡片网格（article-card），标题 h3 + 摘要 + 发布日期 + 阅读更多按钮，支持每行文章数与横向滚动
- **适用场景**：行业知识库 / 博客内容聚合展示，配合内容策略输出行业文章（GEO 内容出口）
- **推荐位置**：首页内容区中后段（品牌内容 / 知识区）
- **子块建议**：3~6；文章由博客专辑自动拉取；显示文章数与每行文章数由 limit 控制
- **宽度模式**：default=container-fluid，recommend=container-fluid；默认宽度即可
- **SEO 要点**：文章标题/摘要/日期天然含长尾词，是 SEO 内容出口；博客专辑需真实存在
- **GEO 要点**：文章实体丰富，AI 可抓取行业知识/FAQ 等结构化信息；建议配标题明确主题
- **组合亲和**：with=featured-collection / rich-text；avoid=连续两个博客类卡片；repeat=单页 ≤2 次
- **注意**：正文生成遵循 site-builder 内容规范（正文 ≥1500 英文词，禁止 H1）

## header-group

### header（页头 / Header）

- **类型/来源**：system / header-group
- **渲染结构**：站点页头：Logo（文字/图片，可居中或居左）、主导航（mega-menu）、搜索/购物车/用户入口；sticky 吸顶与透明模式
- **适用场景**：全站通用（header-group 模板引用），不可作为内容卡添加
- **推荐位置**：页面顶部
- **子块建议**：无；配置在 header-group.json 模板 + settings
- **宽度模式**：default=container-fluid，recommend=container-fluid；全宽页头+内部容器
- **SEO 要点**：Logo 文本/图片 alt 输出站点名；导航内链全站可达性（爬虫核心）
- **GEO 要点**：Organization 品牌实体（站点身份）
- **组合亲和**：with=annoucement / footer；avoid=重复页头；repeat=全站 1 个
- **注意**：logo 居中时一级菜单 ≤5，居左 ≤6（铁律）；子卡片只允许 topbar

### annoucement（公告栏 / Announcement bar）

- **类型/来源**：system / header-group
- **渲染结构**：顶部公告栏（消息+链接，多消息可 Swiper 轮播）
- **适用场景**：全站顶部促销/通知（免运费、折扣码）
- **推荐位置**：页头之上
- **子块建议**：1~3（types: announcement）；每条消息可带链接
- **宽度模式**：default=container-fluid，recommend=w-full；全宽细条
- **SEO 要点**：公告文本（促销词）可索引
- **GEO 要点**：服务承诺实体
- **组合亲和**：with=header；avoid=scrolling-promotion 重复；repeat=全站 1 个
- **注意**：文本简短；不要放敏感信息

## footer-group

### footer（页脚 / Footer）

- **类型/来源**：system / footer-group
- **渲染结构**：站点页脚：多栏菜单、品牌简介、社交、支付图标、版权、底部菜单（footer-design snippet）
- **适用场景**：全站通用（footer-group 模板引用），不可作为内容卡添加
- **推荐位置**：页面底部
- **子块建议**：无；配置在 footer-group.json 模板 + settings
- **宽度模式**：default=container-fluid，recommend=container-fluid；全宽页脚+内部容器
- **SEO 要点**：页脚菜单提供全站导航兜底（爬虫可达性）；品牌信息一致性
- **GEO 要点**：Organization 实体（联系方式/社交链接）
- **组合亲和**：with=header / newsletter；avoid=重复页脚；repeat=全站 1 个
- **注意**：页脚菜单与主导航互补，避免重复过载

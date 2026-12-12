# 排版配方库

> 从 24 个 samples/new_default_theme 主题中提取的 home 页 section 排版方案。
> 装修时直接参考排版顺序和关键参数值。

共 24 个主题配方

## 风格索引

### 最常用 Section 类型

| Section | 出现次数 | 出现率 |
|---------|---------|--------|
| featured-collection | 28 | 117% |
| collection-list | 19 | 79% |
| image-with-text | 18 | 75% |
| slider | 17 | 71% |
| icon-box | 17 | 71% |
| custom-code | 15 | 63% |
| custom-content | 12 | 50% |
| image-with-text-2 | 11 | 46% |
| testimonials | 9 | 38% |
| lookbook | 9 | 38% |

### 按风格浏览

| 风格 | 主题 | Section 数 | 典型序列 |
|------|------|-----------|---------|
| 经典商城款 | sneaker | 8 | custom-code → slider → featured-collection → lookbook → featured-collection → ... |
| 经典商城款 | boutique | 15 | slider → promotion-countdown-timer → rich-text → lookbook → featured-collection → ... |
| 经典商城款 | jewelry | 9 | custom-code → slider → image-with-text → featured-collection → image-with-text-2 → ... |
| 经典商城款 | sapphire | 8 | banner-with-slider → collection-list → countdown-timer → product-tabs → image-with-text → ... |
| 经典商城款 | pod | 10 | custom-code → image-with-text-2 → featured-collection → image-with-text → collection-list → ... |
| 极简风 | baby | 10 | custom-code → slider → collection-list → featured-collection → image-with-text → ... |
| 极简风 | bike | 8 | custom-code → image-with-text-2 → icon-box → product-tabs → testimonials → ... |
| 极简风 | coffee | 4 | custom-content → featured-collection → collection-list → custom-content |
| 极简风 | grove | 8 | slider → product-tabs → banner-with-slider → collection-list → lookbook → ... |
| 极简风 | main | 12 | slider → collection-list → product-tabs → lookbook → scrolling-promotion → ... |
| 活力/彩妆 | bags | 7 | slider → featured-collection → collection-list → featured-collection → featured-product-slider → ... |
| 活力/彩妆 | parade | 9 | slider → product-tabs → lookbook → lookbook → scrolling-promotion → ... |
| 活力/彩妆 | surfboard | 7 | slider → rich-text → featured-collection → image-with-text → collection-list → ... |
| 活力/彩妆 | pet | 8 | custom-code → slider → image-with-text → icon-box → featured-collection → ... |
| 深色/科技 | keyboard | 8 | custom-code → rich-text → slider → icon-box → image-with-text → ... |
| 深色/科技 | smartlight | 8 | custom-code → custom-content → collection-list → icon-box → product-tabs → ... |
| 深色/科技 | speaker | 9 | custom-code → slider → icon-box → image-with-text → image-with-text → ... |
| 深色/科技 | electronic | 9 | custom-code → slider → custom-content → collection-list → featured-collection → ... |
| 季节/节日 | christmas | 9 | custom-code → image-with-text-2 → countdown-timer → collection-list → featured-collection → ... |
| 季节/节日 | halloween | 8 | custom-code → custom-content → custom-content → image-with-text → scrolling-promotion → ... |
| 硬朗/运动 | gym | 9 | custom-code → slider → brand-list → featured-collection → image-with-text → ... |
| 硬朗/运动 | watch | 7 | slider → collection-list → featured-collection → image-with-text → image-with-text-2 → ... |
| 文化艺术 | book | 10 | custom-code → slider → icon-box → custom-content → featured-collection → ... |
| 文化艺术 | ceramic | 7 | custom-code → slider → featured-collection → collection-list → press → ... |

## 详细配方

### baby（10 sections）

**序列**：custom-code → slider → collection-list → featured-collection → image-with-text → collection-list → testimonials → brand-list → image-with-text-2 → gallery

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 3 | collection-list | <span>Top Categories</span> | collection_block, collection_block, collection_block (×3) | color=default, pt=100, pb=100, cols=3, gap=30, h3 |
| 4 | featured-collection | <span>Hot This Week</span> | — | color=scheme-78caf6e9-261c-41f3-a1ff-cd0690880a65, pt=100, pb=100, cols=4, show=8, gap=30, h3 |
| 5 | image-with-text | — | — | color=default, pt=50, pb=0, gap=100, h3 |
| 6 | collection-list | <span>Recommendation</span> | collection_block, collection_block, collection_block, collection_block (×4) | color=default, pt=100, pb=100, cols=4, gap=30, h3 |
| 7 | testimonials | <span style="background:#EAF1F0;">Our... | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=scheme-1a4ce738-10ba-4f6a-8027-947402453f7c, w-full, pt=100, pb=100, h3 |
| 8 | brand-list | <span>Shop by Brands</span> | image, image, image, image, image, image, image, image, image, image (×10) | color=default, pt=100, pb=100, h3 |
| 9 | image-with-text-2 | — | — | color=default, adapt, left middle |
| 10 | gallery | — | image, image, image, image, image (×5) | color=default, container-full, pt=94, pb=0, h3 |

### bags（7 sections）

**序列**：slider → featured-collection → collection-list → featured-collection → featured-product-slider → image-with-text → gallery

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 2 | featured-collection | NEW ARRIVALS | — | color=default, container-fluid, pt=100, pb=100, cols=4, show=4, gap=30, slider |
| 3 | collection-list | OURBAGS | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=scheme-f87788c3-097a-4a2d-802c-e56f06ae2eb4, container-fluid, pt=100, pb=100, cols=4, gap=30, h3, left, slider |
| 4 | featured-collection | BEST SELLERS | — | color=default, container-fluid, pt=100, pb=0, cols=4, show=4, gap=30 |
| 5 | featured-product-slider | FEATURED BAGS | product, product, product (×3) | color=default, pt=100, pb=0 |
| 6 | image-with-text | — | — | color=default, w-full, pt=100, pb=0, h3 |
| 7 | gallery | GALLERY.BAGS | image, image, image, image (×4) | color=default, container-fluid, pt=50, pb=50 |

### bike（8 sections）

**序列**：custom-code → image-with-text-2 → icon-box → product-tabs → testimonials → image-with-text → icon-box → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | image-with-text-2 | — | — | color=default, w-full, adapt, center top |
| 3 | icon-box | Cyling Bike Series | iconbox, iconbox, iconbox (×3) | color=default, pt=100, pb=0, gap=30, h3, left |
| 4 | product-tabs | Cyling bike | tab, tab, tab (×3) | color=default, pt=50, pb=50, cols=3, gap=26, h3 |
| 5 | testimonials | Happy customers | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=scheme-hDFnO9bPUW5z, w-full, pt=100, pb=100, h3 |
| 6 | image-with-text | — | — | color=default, pt=96, pb=100, gap=100, h3 |
| 7 | icon-box | Why shop with Cyling? | iconbox, iconbox, iconbox, iconbox (×4) | color=default, pt=100, pb=100, gap=30, h3 |
| 8 | newsletter | 10% off & the best indie art ever! | — | color=scheme-6mko1udVLwuf, w-full, pt=100, pb=100, vertical |

### book（10 sections）

**序列**：custom-code → slider → icon-box → custom-content → featured-collection → image-with-text → featured-collection → custom-content → collection-list → custom-content

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 3 | icon-box | Member Favorites | iconbox, iconbox, iconbox (×3) | color=default, container-fluid, pt=100, pb=0, gap=30, left, slider |
| 4 | custom-content | — | html (×1) | color=default, container-fluid, pt=100, pb=0, h3 |
| 5 | featured-collection | Bestsellers | — | color=default, container-fluid, pt=100, pb=0, cols=4, show=4, gap=16, left |
| 6 | image-with-text | — | — | color=default, container-fluid, pt=100, pb=0, gap=100, h3 |
| 7 | featured-collection | Just Released | — | color=default, container-fluid, pt=100, pb=0, cols=5, show=5, gap=16, left |
| 8 | custom-content | — | image_card, image_card (×2) | color=default, container-fluid, pt=100, pb=0, h3 |
| 9 | collection-list | Shop by Categories | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=default, container-fluid, pt=100, pb=0, cols=5, gap=30 |
| 10 | custom-content | 自定义内容 | html (×1) | container-fluid, pt=50, pb=50, h3 |

### boutique（15 sections）

**序列**：slider → promotion-countdown-timer → rich-text → lookbook → featured-collection → favorite-product-slider → collection-image-showcase → featured-collection → image-with-text → brand-list → lookbook → testimonials → collection-list → newsletter → icon-box

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | video_slide (×1) | w-full |
| 2 | promotion-countdown-timer | — | text, countdown, button (×3) | color=badge-sale, container-fluid, pt=50, pb=60 |
| 3 | rich-text | — | heading, text, button (×3) | color=default, pt=200, pb=72 |
| 4 | lookbook | Hand-picked | shop-this-look, shop-this-look, shop-this-look (×3) | container-fluid, pt=50, pb=48, h3 |
| 5 | featured-collection | This week’s highlights | — | container-fluid, pt=50, pb=50, cols=4, show=8, gap=30, slider, btn_header |
| 6 | favorite-product-slider | Use this text to share information about | — | container-fluid, pt=50, pb=50 |
| 7 | collection-image-showcase | Shop by Collection | collection, collection, collection (×3) | color=dark, container-fluid, h5 |
| 8 | featured-collection | This week’s highlights | — | container-fluid, pt=50, pb=50, cols=4, show=8, gap=30, slider, btn_header |
| 9 | image-with-text | — | — | color=default, container-fluid, pt=50, pb=50, gap=100 |
| 10 | brand-list | Featured in Press | image, image, image, image, image, image (×6) | color=default, container-fluid, pt=50, pb=50, h3 |
| 11 | lookbook | Hand-picked | lookbook-hero (×1) | color=default, w-full, pt=50, pb=32, h3 |
| 12 | testimonials | What People Are Saying | testimonial, testimonial, testimonial (×3) | color=default, container-fluid, pt=36, pb=34, h3, left |
| 13 | collection-list | Shop by Categories | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=default, container-fluid, pt=50, pb=50, cols=3, gap=41, h3, left, slider |
| 14 | newsletter | Stay up to date with <br> All fashion... | — | w-full, pt=50, pb=50, vertical |
| 15 | icon-box | — | iconbox, iconbox, iconbox, iconbox (×4) | color=default, container-fluid, pt=0, pb=72, gap=30, h3 |

### ceramic（7 sections）

**序列**：custom-code → slider → featured-collection → collection-list → press → lookbook → image-with-text-2

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 3 | featured-collection | Designed with integrity | — | color=default, container-fluid, pt=100, pb=100, cols=5, show=10, gap=30 |
| 4 | collection-list | Our most popular styles | collection_block, collection_block, collection_block, collection_block (×4) | color=footer, container-fluid, pt=100, pb=100, cols=4, gap=30, left, slider |
| 5 | press | — | news, news, news, news, news, news (×6) | color=default, container-fluid, pt=58, pb=66, h3 |
| 6 | lookbook | — | shop-this-look, shop-this-look, shop-this-look (×3) | color=default, container-fluid, pt=0, pb=50, h3 |
| 7 | image-with-text-2 | — | — | color=default, w-full, adapt, center middle |

### christmas（9 sections）

**序列**：custom-code → image-with-text-2 → countdown-timer → collection-list → featured-collection → icon-box → icon-box → testimonials → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | image-with-text-2 | — | — | color=default, w-full, adapt, center middle |
| 3 | countdown-timer |            Hurry up! Sale end in     ... | — | color=badge-sale, container-fluid, pt=62, pb=62, h3 |
| 4 | collection-list | Sale Categories | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=default, pt=100, pb=0, cols=5, gap=50, h3 |
| 5 | featured-collection | Sale Products | — | color=default, container-fluid, pt=100, pb=100, cols=4, show=8, gap=30, h3 |
| 6 | icon-box | Why Mystore? | iconbox, iconbox, iconbox (×3) | color=scheme-8cad6700-7303-4e83-aa07-fb65e1366c48, pt=100, pb=100, gap=30, h3 |
| 7 | icon-box | — | iconbox, iconbox (×2) | color=default, pt=100, pb=50, gap=30, h3 |
| 8 | testimonials | What People Are Saying | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=dark, pt=100, pb=100, h3 |
| 9 | newsletter | Subscription email box | — | color=badge-hot, w-full, vertical |

### coffee（4 sections）

**序列**：custom-content → featured-collection → collection-list → custom-content

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-content | Coffee can be roasted better, brewed ... | image (×1) | color=default, pt=2, pb=0, h3 |
| 2 | featured-collection | Explore hidden coast coffees | — | color=default, pt=100, pb=100, cols=3, show=9, gap=30, h3 |
| 3 | collection-list | Which is for you? | collection_block, collection_block, collection_block (×3) | color=default, pt=50, pb=50, cols=3, gap=30, h3 |
| 4 | custom-content | “If you can’t get to paradise, I’ll b... | — | color=default, pt=60, pb=0, h3 |

### electronic（9 sections）

**序列**：custom-code → slider → custom-content → collection-list → featured-collection → custom-content → featured-collection → image-with-text → icon-box

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 3 | custom-content | — | image_card, image_card, image_card (×3) | color=default, pt=0, pb=0, h3 |
| 4 | collection-list | Trending Collection | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=default, pt=100, pb=0, cols=5, gap=50, h3 |
| 5 | featured-collection | This week’s highlights | — | color=default, pt=100, pb=100, cols=4, show=8, gap=30, h3 |
| 6 | custom-content | — | html (×1) | color=default, pt=0, pb=0, h3 |
| 7 | featured-collection | Recommend for you | — | color=default, pt=100, pb=0, cols=4, show=8, gap=30, h3, slider |
| 8 | image-with-text | — | — | color=scheme-7967ade5-7ccd-4c6e-9584-c2e68cc33773, pt=100, pb=0, gap=100, h3 |
| 9 | icon-box | — | iconbox, iconbox, iconbox (×3) | color=default, pt=100, gap=30, h3 |

### grove（8 sections）

**序列**：slider → product-tabs → banner-with-slider → collection-list → lookbook → brand-list → testimonials → gallery

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | slider_item, slider_item (×2) | w-full |
| 2 | product-tabs | This Week's Highlights | tab, tab (×2) | color=default, container-fluid, pt=50, pb=50, cols=5, gap=30, h3 |
| 3 | banner-with-slider | — | item_slide, item_slide, item_slide (×3) | w-full, pt=0, pb=50, h3 |
| 4 | collection-list | Living out every single day and <br> ... | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=default, container-fluid, pt=62, pb=20, cols=5, gap=12, h3 |
| 5 | lookbook | — | lookbook-slider (×1) | container-fluid, pt=20, pb=50, h3 |
| 6 | brand-list | Featured in Press | image, image, image, image, image, image (×6) | color=default, container-fluid, pt=50, pb=50, h3 |
| 7 | testimonials | Happy Customers | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=footer, container-fluid, pt=100, pb=100, h3 |
| 8 | gallery | Follow us Instagram | image, image, image, image (×4) | color=default, container-full, pt=50, pb=100, h3 |

### gym（9 sections）

**序列**：custom-code → slider → brand-list → featured-collection → image-with-text → featured-collection → image-with-text → image-with-text-2 → icon-box

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item (×1) | w-full |
| 3 | brand-list | — | image, image, image (×3) | container-fluid, pt=50, pb=0, h3 |
| 4 | featured-collection | OUR BEST SELLERS | — | color=default, container-fluid, pt=100, pb=0, cols=5, show=5, gap=30, h3 |
| 5 | image-with-text | — | — | color=default, container-fluid, pt=100, pb=0, gap=120, h3 |
| 6 | featured-collection | HOT THIS WEEK | — | color=default, container-fluid, pt=100, pb=0, cols=5, show=5, gap=30, h3 |
| 7 | image-with-text | — | — | color=default, container-fluid, pt=100, pb=100, gap=120, h3 |
| 8 | image-with-text-2 | — | — | color=default, w-full, adapt, left middle |
| 9 | icon-box | — | iconbox, iconbox, iconbox (×3) | color=default, pt=100, pb=100, gap=30, h3, left |

### halloween（8 sections）

**序列**：custom-code → custom-content → custom-content → image-with-text → scrolling-promotion → featured-collection → custom-content → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | custom-content | — | image, countdown (×2) | color=dark, container-fluid, pt=0, pb=0, h3 |
| 3 | custom-content | SCARY GOOD COLLECTION | image_card, image_card, image_card, image, image (×5) | color=default, container-fluid, pt=100, pb=0 |
| 4 | image-with-text | — | — | color=default, container-fluid, pt=100, pb=100, gap=100 |
| 5 | scrolling-promotion | — | image, image, image, image, image (×5) | color=badge-hot, w-full, pt=12, pb=12 |
| 6 | featured-collection | SPOOKY DEAL! | — | color=scheme-hsvAAFT6rnl8, container-fluid, pt=100, pb=100, cols=4, show=8, gap=30, btn_bottom |
| 7 | custom-content | — | image_with_text, image_with_text (×2) | color=default, container-fluid, pt=100, pb=100, h3 |
| 8 | newsletter | JOIN NEWSLETTER | — | color=default, w-full, pt=100, pb=100, vertical |

### jewelry（9 sections）

**序列**：custom-code → slider → image-with-text → featured-collection → image-with-text-2 → featured-collection → favorite-product-slider → gallery → icon-box

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item (×1) | w-full |
| 3 | image-with-text | — | — | container-fluid, pt=50, pb=50, gap=100, h3 |
| 4 | featured-collection | BLOOM FLORALS | — | pt=50, pb=50, cols=4, show=8, gap=30 |
| 5 | image-with-text-2 | — | — | color=default, w-full, medium, right middle |
| 6 | featured-collection | BLOOM FLORALS | — | pt=50, pb=50, cols=4, show=8, gap=30 |
| 7 | favorite-product-slider | Use this text to share information about | — | container-fluid, pt=50, pb=50 |
| 8 | gallery | Follow us Instagram | image, image, image, image, image (×5) | color=default, container-full, pt=50, pb=0, h3 |
| 9 | icon-box | — | iconbox, iconbox, iconbox, iconbox (×4) | color=default, container-fluid, pt=0, pb=72, gap=30, h3 |

### keyboard（8 sections）

**序列**：custom-code → rich-text → slider → icon-box → image-with-text → video → testimonials → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | rich-text | — | heading, button, subheading (×3) | color=dark, container-fluid, pt=52, pb=52 |
| 3 | slider | — | slider_item (×1) | container-fluid |
| 4 | icon-box | CREATIVE. VERSATILE. POWERFUL. | iconbox, iconbox, iconbox, iconbox (×4) | color=dark, pt=0, pb=72, gap=30, h3 |
| 5 | image-with-text | — | — | container-fluid, pt=50, pb=50, gap=100, h3 |
| 6 | video | — | — | color=dark, container-fluid, pt=82, pb=50 |
| 7 | testimonials | OUR REVIEWS | testimonial, testimonial, testimonial (×3) | color=dark, container-fluid, pt=100, pb=100 |
| 8 | newsletter | INTERESTED IN <br> STAYING IN THE LOOP | — | color=badge-hot, w-full, pt=50, pb=100, vertical |

### main（12 sections）

**序列**：slider → collection-list → product-tabs → lookbook → scrolling-promotion → collection-tabs → brand-list → image-comparison → collection-list → testimonials → gallery → icon-box

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 2 | collection-list | Shop by Categories | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=default, container-fluid, pt=50, pb=50, cols=3, gap=41, h3, left, slider |
| 3 | product-tabs | You are in | tab, tab (×2) | color=default, container-fluid, pt=50, pb=50, cols=5, gap=30, h3 |
| 4 | lookbook | Check out mix & match | shop-this-look, shop-this-look, shop-this-look (×3) | container-fluid, pt=50, pb=50, h3 |
| 5 | scrolling-promotion | — | image, image, image, announcement, announcement, announcement (×6) | color=default, w-full, pt=26, pb=26, gap=40 |
| 6 | collection-tabs | Beautifully functional consciously cr... | collection, collection, collection (×3) | color=default, container-fluid, pt=50, pb=50, left |
| 7 | brand-list | Featured in Press | image, image, image, image, image, image (×6) | color=default, container-fluid, pt=50, pb=50, h3 |
| 8 | image-comparison | Mid-rise super baggy jeans | image, image (×2) | color=default, container-fluid, pt=50, pb=50, h3 |
| 9 | collection-list | Living out every single day and <br> ... | collection_block, collection_block, collection_block, collection_block, collection_block, collection_block (×6) | color=default, container-fluid, pt=50, pb=50, cols=6, h3 |
| 10 | testimonials | Happy Customers | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=footer, container-fluid, pt=100, pb=100, h3, left |
| 11 | gallery | Follow us Instagram | image, image, image, image, image (×5) | color=default, container-full, pt=50, pb=0, h3 |
| 12 | icon-box | — | iconbox, iconbox, iconbox, iconbox (×4) | color=default, container-fluid, pt=0, pb=72, gap=30, h3 |

### parade（9 sections）

**序列**：slider → product-tabs → lookbook → lookbook → scrolling-promotion → collection-tabs → collection-list → testimonials → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | video_slide (×1) | w-full |
| 2 | product-tabs | You are in | tab, tab (×2) | color=default, container-fluid, pt=50, pb=50, cols=5, gap=30, h3 |
| 3 | lookbook | Check out mix & match | shop-this-look, shop-this-look, shop-this-look (×3) | container-fluid, pt=50, pb=50, h3 |
| 4 | lookbook | Hand-picked | item, item (×2) | container-fluid, pt=50, pb=50, h3 |
| 5 | scrolling-promotion | — | image, image, image, announcement, announcement, announcement (×6) | color=default, w-full, pt=26, pb=26, gap=40 |
| 6 | collection-tabs | Beautifully functional consciously cr... | collection, collection, collection (×3) | color=default, container-fluid, pt=50, pb=50, left |
| 7 | collection-list | Living out every single day and <br> ... | collection_block, collection_block, collection_block, collection_block, collection_block, collection_block (×6) | color=default, container-fluid, pt=50, pb=50, cols=6, h3 |
| 8 | testimonials | Happy Customers | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=scheme-6mko1udVLwuf, container-fluid, pt=100, pb=100, h3, left |
| 9 | newsletter | Let’s get in touch | — | color=scheme-hDFnO9bPUW5z, w-full, pt=100, pb=100, vertical |

### pet（8 sections）

**序列**：custom-code → slider → image-with-text → icon-box → featured-collection → collection-list → testimonials → gallery

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 3 | image-with-text | — | — | color=default, pt=50, pb=50, gap=100, h3 |
| 4 | icon-box | — | iconbox, iconbox, iconbox (×3) | color=default, pt=22, pb=50, gap=30, h3 |
| 5 | featured-collection | Our Products | — | color=default, pt=50, pb=50, cols=4, show=4, gap=30, h3 |
| 6 | collection-list | That's Right For Your Pet | collection_block, collection_block, collection_block (×3) | color=default, pt=50, pb=50, cols=3, gap=30, h3 |
| 7 | testimonials | The review are in | testimonial, testimonial, testimonial, testimonial, testimonial, testimonial (×6) | color=scheme-4d14063e-d950-42f2-9695-f69e587ddd7b, w-full, pt=100, pb=100, h3 |
| 8 | gallery | Share Your Story With #Petbowl | image, image, image, image (×4) | color=default, container-fluid, pt=50, pb=50, h3 |

### pod（10 sections）

**序列**：custom-code → image-with-text-2 → featured-collection → image-with-text → collection-list → featured-collection → gallery → featured-collection → icon-box → gallery

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | image-with-text-2 | — | — | color=default, w-full, adapt, left middle |
| 3 | featured-collection | TRENDING THIS WEEK | — | color=default, pt=50, pb=50, cols=4, show=8, gap=30, h3 |
| 4 | image-with-text | — | — | pt=50, pb=50, gap=100, h3 |
| 5 | collection-list | SHOP BY CATEGORIES | collection_block, collection_block, collection_block, collection_block, collection_block, collection_block (×6) | color=default, pt=100, pb=0, cols=6, gap=10, h3 |
| 6 | featured-collection | PET LOVERS | — | color=default, pt=100, pb=0, cols=4, show=4, gap=30, h3, slider |
| 7 | gallery | Gallery images | image, image, image (×3) | container-fluid, pt=50, pb=50, h3 |
| 8 | featured-collection | BESTIES GIFTS | — | color=default, pt=100, pb=0, cols=4, show=12, gap=30, h3, slider, btn_bottom |
| 9 | icon-box | PRODUCT ARTWORK IS CREATED BY TALENTE... | iconbox, iconbox, iconbox (×3) | pt=100, pb=4, gap=30, h3 |
| 10 | gallery | — | image, image, image, image, image, image (×6) | color=default, container-full, pt=50, pb=50, h3 |

### sapphire（8 sections）

**序列**：banner-with-slider → collection-list → countdown-timer → product-tabs → image-with-text → lookbook → promotion-banner → icon-box

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | banner-with-slider | — | item_slide, item_slide, item_slide (×3) | container-fluid, pt=0, pb=50, h3 |
| 2 | collection-list | Living out every single day and <br> ... | collection_block, collection_block, collection_block, collection_block, collection_block, collection_block (×6) | color=default, container-fluid, pt=50, pb=50, cols=6, h3 |
| 3 | countdown-timer | Annual Sale Event | — | color=default, container-fluid, pt=50, pb=50, h3 |
| 4 | product-tabs | You are in | tab, tab (×2) | color=default, container-fluid, pt=50, pb=50, cols=5, gap=30, h3 |
| 5 | image-with-text | — | — | color=scheme-6mko1udVLwuf, container-fluid, pt=100, pb=100, gap=100 |
| 6 | lookbook | Check out mix & match | shop-this-look, shop-this-look, shop-this-look (×3) | container-fluid, pt=50, pb=50, h3 |
| 7 | promotion-banner | The Bigger Markdowns | promotion (×1) | color=default, container-fluid, pt=70, pb=70 |
| 8 | icon-box | — | iconbox, iconbox, iconbox, iconbox (×4) | color=default, container-fluid, pt=0, pb=72, gap=30, h3 |

### smartlight（8 sections）

**序列**：custom-code → custom-content → collection-list → icon-box → product-tabs → custom-content → icon-box → blog-posts

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | custom-content | — | text, image (×2) | color=default, container-fluid, pt=0, pb=0, h3 |
| 3 | collection-list | — | collection_block, collection_block, collection_block (×3) | color=default, container-fluid, pt=42, pb=100, cols=3, gap=30, h3 |
| 4 | icon-box | What's included | iconbox, iconbox, iconbox (×3) | color=default, pt=70, pb=100, gap=30, h3 |
| 5 | product-tabs | Shop smart sleep devices | tab, tab (×2) | color=default, container-fluid, pt=100, pb=0, cols=4, gap=30, h3 |
| 6 | custom-content | — | text, image (×2) | color=default, container-fluid, pt=100, pb=100, h3 |
| 7 | icon-box | As Seen in | iconbox, iconbox, iconbox (×3) | color=default, pt=70, pb=100, gap=50, h3 |
| 8 | blog-posts | The slumber party | — | color=default, container-fluid, pt=100, pb=100, h3 |

### sneaker（8 sections）

**序列**：custom-code → slider → featured-collection → lookbook → featured-collection → collection-tabs → brand-list → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 3 | featured-collection | SHOP MEN | — | color=default, container-fluid, pt=62, pb=50, cols=5, show=5, gap=30, h3 |
| 4 | lookbook | Check out mix & match | shop-this-look, shop-this-look, shop-this-look (×3) | container-fluid, pt=50, pb=50, h3 |
| 5 | featured-collection | SHOP WOMEN | — | color=default, container-fluid, pt=62, pb=50, cols=5, show=5, gap=30, h3 |
| 6 | collection-tabs | Beautifully functional consciously cr... | collection, collection, collection (×3) | color=default, container-fluid, pt=50, pb=50, left |
| 7 | brand-list | Featured in Press | image, image, image, image, image, image (×6) | color=default, container-fluid, pt=50, pb=50, h3 |
| 8 | newsletter | SUBSCRIBE TO BE FRIEND | — | color=default, w-full, pt=50, pb=50, vertical |

### speaker（9 sections）

**序列**：custom-code → slider → icon-box → image-with-text → image-with-text → featured-collection → image-with-text-2 → featured-collection → image-with-text-2

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | custom-code | — | — | — |
| 2 | slider | — | slider_item (×1) | w-full |
| 3 | icon-box | Find the right connected speaker for you | iconbox, iconbox, iconbox, iconbox, iconbox (×5) | color=default, container-fluid, pt=100, pb=0, gap=30, h3 |
| 4 | image-with-text | — | — | color=default, container-fluid, pt=30, pb=50, gap=60, h3 |
| 5 | image-with-text | — | — | color=default, container-fluid, pt=50, pb=50, gap=60, h3 |
| 6 | featured-collection | Choose your style | — | color=default, container-fluid, pt=50, pb=50, cols=3, show=3, gap=30, slider |
| 7 | image-with-text-2 | — | — | color=default, container-fluid, adapt, left middle, overlay |
| 8 | featured-collection | Featured collection | — | color=default, container-fluid, pt=68, pb=50, cols=4, show=8, gap=30, h3, slider |
| 9 | image-with-text-2 | — | — | color=default, w-full, adapt, right middle |

### surfboard（7 sections）

**序列**：slider → rich-text → featured-collection → image-with-text → collection-list → featured-collection → image-with-text-2

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | slider_item, slider_item, slider_item (×3) | w-full |
| 2 | rich-text | — | heading, text, button, subheading (×4) | color=footer, container-fluid, pt=52, pb=76 |
| 3 | featured-collection | BEST SELLERS | — | color=default, container-fluid, pt=68, pb=100, cols=4, show=8, gap=30, h3, slider |
| 4 | image-with-text | — | — | color=default, container-fluid, pt=50, pb=50, gap=100, h3 |
| 5 | collection-list | SHOP BY CATEGORY | collection_block, collection_block, collection_block, collection_block, collection_block (×5) | color=scheme-6ee3b9ef-0167-4c14-aeac-e0a2f63d957f, container-fluid, pt=100, pb=100, cols=3, gap=30, h3, left, slider |
| 6 | featured-collection | PERFECT SURFBOARD | — | color=default, container-fluid, pt=68, pb=50, cols=3, show=3, gap=30, h3 |
| 7 | image-with-text-2 | — | — | color=default, w-full, adapt, left middle |

### watch（7 sections）

**序列**：slider → collection-list → featured-collection → image-with-text → image-with-text-2 → blog-posts → newsletter

| # | Section | Heading | 子卡片 | 关键设置 |
|---|---------|---------|--------|---------|
| 1 | slider | — | slider_item, slider_item, slider_item (×3) | container-fluid |
| 2 | collection-list | SHOP BY CATEGORY | collection_block, collection_block, collection_block (×3) | color=default, container-fluid, pt=100, pb=0, cols=3, gap=30, h3 |
| 3 | featured-collection | TRENDING NOW | — | color=default, container-fluid, pt=100, pb=0, cols=5, show=5, gap=30, h3, btn_bottom |
| 4 | image-with-text | — | — | color=default, pt=100, pb=100, gap=100, h3 |
| 5 | image-with-text-2 | — | — | color=dark, container-fluid, adapt, center middle, overlay |
| 6 | blog-posts | OUR JOURNAL | — | color=default, pt=100, pb=100, h3 |
| 7 | newsletter | JOIN THE CORE CLUB | — | color=dark, w-full, pt=60, pb=60, vertical |

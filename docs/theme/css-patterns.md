# CSS 招式库

> 从 24 个 samples/new_default_theme 主题中提取的全局 custom_css。
> 按效果分类，装修时直接复用。

包含 CSS 的主题：15/24

## 效果分类速查

| 效果 | 主题（含此效果） |
|------|-----------------|
| 装饰线 | baby, speaker |
| 圆角 | baby, book, christmas, electronic, gym, pet, pod, smartlight, speaker, watch |
| 页脚 | baby, bags, book, ceramic, christmas, coffee, electronic, gym, pet, pod, smartlight, speaker, surfboard, watch |
| 页头/导航 | baby, book, ceramic, christmas, coffee, electronic, gym, halloween, pet, pod, smartlight, speaker, watch |
| 搜索框 | baby, book, electronic, pod, watch |
| 商品卡片 | book, ceramic, pet, pod, smartlight, speaker, watch |
| 邮件订阅 | baby, bags, book, ceramic, christmas, electronic, gym, pet, pod, smartlight, speaker, surfboard |

## 详细招式

### baby

**效果标签**：圆角 · 装饰线 · 字重 · 字号 · 邮件订阅 · 页脚 · 页头/导航 · 搜索框 · 颜色覆盖 · 背景 · 定位/布局 · 间距

**圆角/装饰线/字重/字号/邮件订阅/页脚/页头/导航/搜索框/颜色覆盖/背景/定位/布局/间距**：

```css
:root {
  --input-rounded: 22px;
}
body .f-header__search {
  border-radius: 22px;
}
.f-section__heading {
  position: relative;
}
.f-section__heading span {
  padding: 0 30px;
  background: #fff;
  position: relative;
  z-index: 1;
}
.f-section__heading::after {
  position: absolute;
  content: "";
  left: 0;
  top: 50%;
  height: 1px;
  width: 100%;
  border-top: 1px dashed #c7c7c7;
  transform: translateY(-50%);
}
.f-footer { border-top: 1px solid var(--color-border); }
@media (min-width: 1024px) {
  .f-footer .f-footer--block-newsletter .f-footer--block-title {
    font-size: 30px;
    font-weight: 600;
    line-height: 43px;
  }
}
@media (min-width: 1280px) {
  .f-footer .f-footer--block-newsletter {
    padding-right: 70px;
  }
}
```

### bags

**效果标签**：字重 · 字号 · 字间距 · 邮件订阅 · 页脚 · 幻灯片 · 颜色覆盖 · 背景 · 副标题 · 间距

**字重/字号/字间距/邮件订阅/页脚/幻灯片/颜色覆盖/背景/副标题/间距**：

```css
.f-footer--block-title {
  font-family: "F-Body-Font";
  font-weight: 500;
}
body .f-section__subheading,
body .f-content-box__subheading {
  color: #c96e15;
  font-size: 14px;
  font-family: "F-Body-Font";
  font-weight: 500;
  letter-spacing: 1px;
  margin-bottom: 10px;
}
.f-custom-collection-list .f-section__subheading {
color: #FFF;
}
.f-custom-image-with-text .f-image-with-text__content {
  padding: 40px;
  background-image: url("https://cdn.shopify.com/s/files/1/0561/2742/2636/files/1_1d68cc71-0dfe-4d2f-b2e8-1419ebb07b41.jpg?v=1621226206");
  background-size: cover;
  background-repeat: no-repeat;
}
@media (min-width: 1280px) {
  .f-custom-slideshow .f-slide__content {
    padding-left: 100px;
  }
}
@media (max-width: 767px) {
  .f-custom-slideshow .f-slide__content .f-button--primary {
    width: 100%;
  }
  .f-custom-slideshow .f-slide__subtitle img {
    max-width: 100px;
    margin: 0 auto 10px;
  }
}
@media(max-width: 767px) {
.f-custom-image-with-text .f-image-with-text__content {
padding: 30px 15px 40px;
}
.f-custom-image-with-text .f-image-with-text__inner {
margin: 0 -15px;
}
}
.h6, .h5 {
font-family: 'F-Body-Font';
}
.f-footer .f-newsletter-form__wrapper {
background: #fff;
}
```

### book

**效果标签**：圆角 · 页头/导航 · 字重 · 字号 · 搜索框 · 商品卡片 · 颜色覆盖 · 背景 · 布局 · 邮件订阅 · 页脚 · 间距

**圆角/页头/导航**：

```css
:root {
  --input-rounded: 5px;
}
body .f-menu {
  --main-link-py: 28px;
}
body .f-button.f-button--link:before,
body .f-button.f-button--link:after {
  height: 1px;
}
```

**圆角/字重/字号/页头/导航/搜索框/商品卡片/颜色覆盖**：

```css
.f-product-card .f-product-card__media {
  border-radius: 5px;
}
.f-product-card .f-product-card__title {
  font-size: 24px;
  font-weight: 400;
}
.f-product-card__price .f-price {
  font-weight: 600;
}
.f-product-card__price .f-price__sale .f-price-item--sale {
  color: #b22234;
}
.f-header__search.f-search-form--full {
  --color-border: transparent;
```

**圆角/颜色覆盖/背景/布局**：

```css
min-width: 287px;
  background-color: #f5f5f5;
  flex-direction: row-reverse;
  border-radius: 5px;
}
```

**邮件订阅/页脚/颜色覆盖/背景**：

```css
.f-footer--block-newsletter {
  --color-border: transparent;
}
.f-footer--block-newsletter .f-newsletter-form--bordered .f-newsletter-form__input,
.f-footer--block-newsletter .f-newsletter-form--bordered .f-newsletter-form__button {
  background-color: #f5f5f5;
}
.f-footer--block-newsletter .f-newsletter-form--bordered .f-newsletter-form__button {
  color: #fff;
  background-color: #000;
}
```

**字号/邮件订阅/页脚/颜色覆盖**：

```css
.f-footer--block-newsletter .f-footer--block-newsletter-desc {
  color: #696969;
}
body .f-footer--block .f-footer--block-title {
  font-size: 18px;
}
```

**字号/邮件订阅/页脚/页头/导航/搜索框/间距**：

```css
@media (min-width: 1536px) {
  .f-header__search.f-search-form--full {
    min-width: 487px;
  }
}
@media (min-width: 768px) {
  body .f-footer--block .f-footer--block-title {
    font-size: 24px;
  }
  body .f-footer--block-newsletter .f-footer--block-title {
    font-size: 34px;
  }
  body .f-footer--block-newsletter .f-footer--block-inner {
    max-width: 85%;
  }
  body .f-footer .f-newsletter-form {
    margin-top: 50px;
  }
  body .f-footer--bottom .social-media-links {
    margin-bottom: 0;
  }
}
```

### ceramic

**效果标签**：字号 · 字间距 · 字重 · 文字变换 · 邮件订阅 · 页脚 · 页头/导航 · 商品卡片 · 专辑卡片 · 副标题 · 定位/布局

**字号/字间距**：

```css
.f-announcement-bar .f-announcement-bar__content {
  font-size: 14px;
  letter-spacing: 2px;
}
```

**字重/字号/文字变换/字间距/邮件订阅/页脚/页头/导航/商品卡片/专辑卡片/副标题/定位/布局**：

```css
.f-menu .f-menu__item--parent .f-menu__link--main {
  font-size: 15px;
}
.f-section__subheading {
  font-size: 15px;
}
.f-footer--block:not(.f-footer--block-newsletter) .f-footer--block-title,
.f-richtext__subtitle,
.f-section__subheading {
  letter-spacing: 1px;
  font-weight: 500;
  text-transform: uppercase;
  font-family: 'F-Body-Font';
}
@media (min-width: 768px) {
 .f-footer .f-footer--block-newsletter .f-footer--block-title {
 font-size: 42px;
 }
 }
 @media (max-width: 767px) {
 .f-footer--block-newsletter .f-footer--block-title {
 text-transform: uppercase;
 }
 }
 .f-collection-card__info h3,
 .f-product-card__title h3 {
 font-family: 'F-Body-Font';
 }
```

### christmas

**效果标签**：圆角 · 字重 · 字号 · 文字变换 · 字间距 · 邮件订阅 · 页脚 · 页头/导航 · 颜色覆盖 · 背景 · 定位/布局 · 间距

**圆角/字重/字号/文字变换/字间距/邮件订阅/页脚/页头/导航/颜色覆盖/背景/定位/布局/间距**：

```css
.f-button--link:before, .f-section__description a:before, .f-button--link:after, .f-section__description a:after { background: rgb(var(--color-foreground-secondary)); } .f-footer .f-footer--block .f-footer--block-title { font-family: 'M-Body-Font'; } body .f-custom-newsletters {   background-image: url('https://cdn.shopify.com/s/files/1/0595/7291/2305/files/bg-newsletter.jpg?v=1636184520');   background-repeat: no-repeat;   background-size: cover; } .f-custom-newsletters .f-newsletter-form__wrapper {   border-radius: 4px; }  .f-custom-newsletters .f-newsletter-section__header  { margin-bottom: 22px; } .f-custom-promotion .f-icon-box__heading { font-family: 'M-Body-Font'; } .main-product__block-vendor {     letter-spacing: 2px;     text-transform: uppercase;     font-weight: 600;     font-size: 15px;     color: #C02C30; } .f-countdown-timer__digit { font-family: 'M-Heading-Font'; }
```

### coffee

**效果标签**：字号 · 页脚 · 页头/导航 · 颜色覆盖 · 间距

**字号/页脚/页头/导航/颜色覆盖/间距**：

```css
.no-underline {
  text-decoration: none !important;
}
.f-header__desktop .f-header__logo {
  padding-top: 25px;
  padding-bottom: 25px;
}
.f-custom-featured-collection .container {
  border-bottom: 1px solid rgb(var(--color-border));
}
.f-custom-content-section .container {
  border-top: 1px solid rgb(var(--color-border));
  border-bottom: 1px solid rgb(var(--color-border));
}
.f-custom-content-section .f-section__description {
  color: rgb(var(--color-body-text));
}
body .f-footer--middle .f-footer--block-title {
  font-size: 20px;
}
```

### electronic

**效果标签**：圆角 · 字重 · 邮件订阅 · 页脚 · 搜索框 · 颜色覆盖 · 间距 · 字号 · 页头/导航 · 定位/布局

**圆角/字重/邮件订阅/页脚/搜索框/颜色覆盖/间距**：

```css
body .form-field,
body .f-search-form--full {
  border-color: #000;
}
body .f-search-form--full {
  border-radius: 30px;
}
.f-footer--block-menu .f-footer--block-title {
  font-weight: 600;
}
body .f-footer--block-newsletter .f-footer--block-title {
  margin-bottom: 8px;
  font-weight: 600;
}
body .f-footer--block-newsletter .f-footer--block-newsletter-desc {
  margin-bottom: 12px;
}
body .f-footer--block-newsletter .f-newsletter-form--bordered .f-newsletter-form__button--icon {
  border-width: 2px;
  border-left-width: 0;
  border-color: #000
}
```

**字重/字号/邮件订阅/页脚/页头/导航/搜索框/定位/布局/间距**：

```css
@media (min-width: 1024px) {
  .f-header__desktop .f-header__search.f-search-form--full {
    width: 600px;
  }
}
@media (min-width: 1280px) {
  .f-header__desktop .f-header__search.f-search-form--full {
    width: 35%;
    position: absolute;
    left: 50%;
    justify-content: space-between;
    transform: translate(-50%, 0);
  }
  body .f-footer--block-newsletter {
    padding-right: 5%;
  }
  body .f-footer--block-newsletter .f-footer--block-title {
    line-height: 52px;
    font-size: 36px;
    font-weight: 500;
  }
  body .f-footer--block-newsletter .f-footer--block-newsletter-desc {
    margin-bottom: 30px;
  }
}
@media(min-width: 1536px) {
  .f-header__desktop .f-header__search.f-search-form--full {
    width: 25%;
  }
}
```

### gym

**效果标签**：圆角 · 字重 · 字号 · 文字变换 · 字间距 · 邮件订阅 · 页脚 · 页头/导航 · 颜色覆盖 · 背景 · 副标题 · 定位/布局

**圆角/字重/字号/文字变换/字间距/邮件订阅/页脚/页头/导航/颜色覆盖/背景/副标题/定位/布局**：

```css
.f-button--link:before, .f-section__description a:before, .f-button--link:after, .f-section__description a:after {background: rgb(var(--color-button));}.f-menu .f-menu__item--parent .f-menu__link--main {font-weight: 700;}.f-custom-content-section .f-image-card .f-button--link {font-weight: 700;font-family: 'F-Heading-Font';}.f-button.f-button--link {--color-border-btn-link: var(--color-primary);}.f-richtext__subtitle {text-transform: uppercase;letter-spacing: 1px;color: rgb(var(--color-button));}.f-newsletter-form__wrapper {background-color: #fff;color: #000;--input-rounded: 0;--color-border: #fff;}.f-footer .f-footer--block .f-footer--block-title {text-transform: uppercase;}@media(min-width: 768px) {.f-footer .f-footer--block-newsletter .f-footer--block-title {font-size: 36px;}.f-custom-content-section .f-image-card .f-button--link {font-size: 36px;}}
```

### halloween

**效果标签**：页头/导航 · 颜色覆盖

**页头/导航/颜色覆盖**：

```css
.f-mega-active header {
color: #000 !important;
}
```

### pet

**效果标签**：圆角 · 字重 · 字号 · 邮件订阅 · 页脚 · 页头/导航 · 商品卡片 · 颜色覆盖 · 背景 · 间距

**圆角/字重/字号/邮件订阅/页脚/页头/导航/商品卡片/颜色覆盖/背景/间距**：

```css
:root { --input-rounded: 50px; }  .f-cart-count-bubble,  .f-wishlist-count,  .f-menu__link--main { font-weight: 700; }  .f-product-card  .f-product-card__title { color:rgb(var(--color-forceground)); }  .f-product-card  .f-product-card__name,  .f-product-card__price  .f-price { font-weight: 700; font-family: 'F-Heading-Font'; }  .f-product-card  .f-product-card__name { font-size: 18px; }  .f-footer  .f-footer--middle  .f-footer--block-title { font-weight: 700 !important; font-size: 18px; }  .f-newsletter-form__wrapper { --inputs-radius: 50px; }  .f-footer  .f-newsletter-form--bordered  .f-newsletter-form__button { background-color: #fff; }  .f-footer  .f-newsletter-form svg { fill: #0F4226; } body  .f-footer  .f-newsletter-form { margin-top: 35px; } body  .f-mobile-sticky-bar--item { color: #fff; } @media(min-width: 1280px) {  .f-footer  .f-footer--block-newsletter  .f-footer--block-title { font-size: 34px; line-height: 1.5; margin-bottom: 10px; } body  .f-footer  .f-newsletter-form { margin-top: 25px; } }
```

### pod

**效果标签**：圆角 · 字重 · 字号 · 文字变换 · 邮件订阅 · 页脚 · 页头/导航 · 搜索框 · 商品卡片 · 专辑卡片 · 颜色覆盖 · 背景 · 定位/布局 · 布局 · 间距 · 阴影

**圆角/字重/字号/文字变换/邮件订阅/页脚/页头/导航/搜索框/商品卡片/专辑卡片/颜色覆盖/背景/定位/布局/布局/间距/阴影**：

```css
.f-menu .f-menu__item--parent .f-menu__link--main {   font-weight: 600;   font-size: 15px; } .f-header__desktop .f-header__top .f-header__left {   width: auto; } .f-header__desktop .f-header__top .f-header__right, .f-header__desktop .f-header__top .f-header__right .f-search-form__label {   flex: 1; } .f-header__desktop .f-header__top .f-search-form--full {   position: relative;   width: 100%;   margin: 0 40px;   background: #fff;   border-radius: 0;   border: none;   box-shadow: 0 0 20px 0 rgba(0,0,0,0.12); } .f-header__desktop .f-header__top .f-search-form--full .f-search-form__button {   background: #000;   color: #fff; } .f-header__desktop .f-header__main .f-menu {   justify-content: center; } .h5, .h6, .f-product-card__title .f-product-card__name, .f-collection-card__link {   font-family: 'F-Body-Font'; } .f-collection-card__link {   font-weight: 600; } .f-footer .f-newsletter-form__wrapper {   background-color: #fff;   --input-rounded: 0;   --color-border: #fff;   box-shadow: 0 0 20px 0 rgba(0,0,0,0.12); } .f-footer .f-footer--block:not(.f-footer--block-newsletter) .f-footer--block-title {   font-family: 'F-Body-Font';   font-weight: 600; } .f-footer .f-footer--block .f-footer--block-title {   text-transform: uppercase; } @media (min-width: 768px) {   .f-footer .f-footer--block.f-footer--block-newsletter .f-footer--block-title {     font-size: 36px;   } }
```

### smartlight

**效果标签**：页头/导航 · 圆角 · 字重 · 字号 · 邮件订阅 · 页脚 · 商品卡片 · 颜色覆盖 · 背景 · 间距

**页头/导航**：

```css
body .f-menu {--main-link-py: 30px;}
```

**圆角/字重/字号/邮件订阅/页脚/页头/导航/商品卡片/颜色覆盖/背景/间距**：

```css
.f-menu .f-menu__item--parent .f-menu__link--main {
  font-weight: 700;
  font-size: 15px;
}
.f-product-card .f-product-card__media,
.f-article-card .f-article-card__image {
  border-radius: 20px;
}
.f-footer {
  border-top: 1px solid #eee;
}
.f-footer .f-newsletter-form__wrapper {
  --input-rounded: 5px;
  --color-border: transparent;
  background-color: #eee;
  border-radius: 5px;
}
.f-custom-background-box .f-section-py {
  background: #E9F1FB;
  border-radius: 8px;
}
@media (min-width: 768px) {
  .f-footer .f-footer--block-newsletter .f-footer--block-title {
    font-size: 36px;
  }
}
@media (min-width: 1280px) {
  .f-custom-background-box .f-section-py {
    border-radius: 20px;
    padding-left: 50px;
    padding-right: 50px;
  }
}
@media (min-width: 1280px) {
  .f-custom-background-box .f-section-py {
    padding-left: 75px;
    padding-right: 75px;
  }
}
```

### speaker

**效果标签**：圆角 · 装饰线 · 按钮下划线动画 · 字重 · 字号 · 邮件订阅 · 页脚 · 页头/导航 · 商品卡片 · 颜色覆盖 · 背景 · 布局 · 间距

**圆角/装饰线/按钮下划线动画/字重/字号/邮件订阅/页脚/页头/导航/商品卡片/颜色覆盖/背景/布局/间距**：

```css
:root {  --input-rounded: 52px;}.f-button.f-button--link::after,.f-button.f-button--link::before {  height: 1px;}body:not(.template-index) .f-footer {  border-top: 2px solid #eee;}.f-header__desktop .f-menu {  --main-link-py: 34px;}.f-header__desktop .f-header__center {  justify-content: flex-start;  margin-left: 15px;}.f-menu__link--main {  font-size: 15px;  font-weight: 600;}body .f-footer .f-footer--block-title {  font-size: 18px;}.f-product-card .f-product-sale-progress {  display: none;}.f-newsletter-form .form-field {--color-form-field: transparent;--inputs-border-width: 2px;border-radius: 50px;}.f-newsletter-form__button:hover,.f-newsletter-form__button:focus {background-color: transparent;color: rgb(var(--color-form-field-text));}.sf__footer-bottom .social-media-links a {  color: #fff;}@media (min-width: 1280px) {  body .f-footer .f-footer--block-title {    font-size: 24px;  }  body .f-footer--block-newsletter .f-footer--block-title {    font-size: 48px;    line-height: 1.167;    font-weight: 600;    margin-bottom: 13px;  }  .f-footer--block-newsletter .f-footer--block-newsletter-desc {    font-weight: 600;    padding: 0;    line-height: 1.5;    font-size: 24px;  }  .f-footer .f-footer--block-newsletter .f-newsletter-form {    margin-top: 35px;  }}@media (max-width: 767px) {  body .f-footer--bottom {    padding-top: 20px;  }}
```

### surfboard

**效果标签**：字重 · 字号 · 字间距 · 邮件订阅 · 页脚 · 幻灯片 · 颜色覆盖 · 背景 · 副标题

**字重/字号/字间距/邮件订阅/页脚/幻灯片/颜色覆盖/背景/副标题**：

```css
.f-newsletter-form__wrapper {   background-color: #FFF;   --color-border: #000; } .f-footer--block .f-footer--block-title, .f-richtext__subtitle:not(.f-slide__subtitle), .f-section__subheading, .f-hero__content .f-hero__title {   font-weight: 700; } .f-custom-content-block-text .f-richtext__subtitle{ color: var(--color-sub-text); letter-spacing: 1px; } .f-custom-content-block-text .f-richtext__description { color: var(--color-body-text); } @media (min-width: 768px) { .f-custom-content-block-text .f-richtext__description { font-size: 32px; }   .f-footer .f-footer--block-newsletter .f-footer--block-title {     font-size: 42px;   } }
```

### watch

**效果标签**：字重 · 字号 · 文字变换 · 页脚 · 页头/导航 · 商品卡片 · 专辑卡片 · 颜色覆盖 · 定位/布局 · 间距 · 背景 · 阴影 · 按钮下划线动画 · 圆角 · 搜索框 · 幻灯片

**字重/字号/文字变换/页脚/页头/导航/商品卡片/专辑卡片/颜色覆盖/定位/布局/间距**：

```css
.f-header__menu .f-menu__item--parent .f-menu__link--main {
  font-size: 14px;
  font-weight: 700;
}
.f-article-card__title {
  text-transform: uppercase;
  font-weight: 700 !important;
  margin-bottom: 18px !important;
}
.f-footer--block .f-footer--block-title {
  font-weight: 700;
}
.f-collection-card h3 a {
  font-weight: 700;
  text-transform: uppercase;
}
.f-product-card__title .f-product-card__name {
  font-weight: 700;
}
.f-button {
  border-width: 2px !important;
}
.f-custom-collection-list .f-collection-card__info h3:hover {
  color: #666666;
}
```

**颜色覆盖/背景/阴影**：

```css
.f-custom-hero .f-hero__content .f-button--secondary:hover {
  background-color: #fff;
  box-shadow: 0 0 0 0.2rem #fff;
  border-color: #fff !important;
  color: #000 !important;
}
.f-button.f-button--link {
  border-width: 0 !important;
}
```

**按钮下划线动画**：

```css
.f-button.f-button--link::after,
.f-button.f-button--link::before {
  height: 1px !important;
}
```

**圆角/页头/导航/搜索框/颜色覆盖/间距**：

```css
.f-header__desktop .f-search-form--full {
  border-width: 0 0 2px;
  border-radius: 0;
--color-border: #E6E1E1;
}
.f-header__desktop .f-search-form--full .f-search-form__button {
  padding-left: 0;
  margin-left: -5px;
}
```

**页脚/幻灯片/颜色覆盖/间距**：

```css
@media (min-width: 1024px) {
  .f-custom-slideshow .f-slide__content {
    margin-right: 100px;
  }
  .f-footer .f-footer--bottom .f-footer--bottom-inner {
    border-top: 1px solid #eee;
  }
}
@media (max-width: 576px) {
  .f-hero__inner .f-button.f-button--secondary, 
  .f-hero__inner .f-button.f-button--link {
    --content-color: #000;
  }
}
```

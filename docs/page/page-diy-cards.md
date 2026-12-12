# Page DIY — 可用卡片速查

> 通过 `get-page-content-add-sections` API 获取，从 `data.sections.section_arr.static` 取值。
> 全文具类型清单见 [`docs/diy-layout/get-page-content-add-sections.md`](../diy-layout/get-page-content-add-sections.md)。

---

## 图片/视觉类

| type | 说明 | 场景 |
|---|---|---|
| `slider` | 全宽轮播 Hero | 首屏大图冲击，3 张 slide 最佳 |
| `banner-with-slider` | 左图右滑动卡片 | 品牌展示 + 产品亮点 |
| `image-with-text` | 左图右文（标准） | 图文并茂介绍 |
| `image-with-text-1` | 图文变体 1 | 替代排版 |
| `image-with-text-2` | 全宽大图+文字叠加 | 首屏替代 slider，视觉冲击强 |
| `multiple-image-with-text` | 多图文模块 | 多个图文项目并列 |
| `gallery` | 图片画廊 | 图片集展示 |
| `video-hero` | 视频 Hero | 背景视频+文字 |
| `video` | 视频模块 | 嵌入视频 |
| `image-comparison` | 图片对比 | 前后对比效果 |
| `hotspots-image` | 热点图 | 图片上标注可点击热点 |
| `icon-box` | 图标盒子 | 卖点提炼、特性展示 |
| `collage-tabs` | 拼贴标签页 | 分类展示 |
| `maps` | 地图 | 位置展示 |
| `brand-list` | 品牌列表 | 合作品牌展示 |

## 文本内容

| type | 说明 | 场景 |
|---|---|---|
| `rich-text` | 富文本 | 任意文字内容（通过 blocks 渲染） |
| `collapsible-tabs` | 折叠标签页 | FAQ、规格说明 |
| `press` | 媒体报道 | 媒体引用展示 |
| `testimonials` | 客户评价 | 社会证明 |
| `countdown-timer` | 倒计时 | 促销活动 |
| `scrolling-promotion` | 滚动促销 | 顶部促销条 |
| `promotion-banner` | 促销 Banner | 营销活动入口 |
| `promotion-countdown-timer` | 促销倒计时 | 限时活动 |

## 代码/布局

| type | 说明 | 场景 |
|---|---|---|
| `custom-code` | 自定义代码（CSS） | 自定义样式/脚本 |
| `empty-space` | 空白间距 | 调整 section 间距 |
| `custom-content` | 自定义内容 | 混合 text/image/video/newsletter |

## 联盟营销专用

| type | 说明 |
|---|---|
| `affiliate-banner-card` / `affiliate_banner_card` / `affiliate_banner_page` | 联盟 Banner |
| `affiliate-login-2-card` / `affiliate-login-card` | 联盟登录卡片 |
| `affiliate-questions-card` | 联盟问答 |
| `affiliate-step-icon-card` | 联盟步骤图标 |
| `affiliate-text-content-card` | 联盟文本 |

---

## 快速选卡指南

| 想要的效果 | 推荐卡片 |
|---|---|
| 首屏大图 | `slider`（轮播）/ `image-with-text-2`（单图） |
| 图文介绍 | `image-with-text`（左图右文）/ `multiple-image-with-text`（多列） |
| 纯文字内容 | `rich-text`（blocks 模式） |
| 卖点/特性 | `icon-box`（图标+文字） |
| FAQ | `collapsible-tabs` |
| 客户评价 | `testimonials` |
| 邮箱订阅 | `custom-content`（内嵌 newsletter） |
| 促销 | `promotion-banner` / `countdown-timer` |
| 调整间距 | `empty-space` |

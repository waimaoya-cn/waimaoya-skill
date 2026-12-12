# 网站配色与视觉风格采集（v5.4，用户规则 55.txt）

> 网站采集阶段除文字、图片外，**必须分析目标网站配色体系与视觉风格**，作为模版装修的颜色/风格依据。
> **用户提供参考域名时，装修配色以其网站为主（70%），行业优秀网站趋势（20%），WaiMaoYa 默认规范（10%）。**

## 1. 配色采集范围（AI + 脚本）

- Header 区域：Logo 色 / 导航文字色 / Header 背景 / 按钮色 / 边框色
- 首页 Banner 区域：Banner 主背景 / 图片整体色调 / 标题文字色 / 按钮色 / 装饰色
- 商品展示区域：卡片背景 / 标题色 / 价格色 / 标签色 / 按钮色
- 内容模块区域：图文背景 / Blog 色 / FAQ 色 / Footer 色

## 2. 提取规则（AI 决策 + 脚本执行）

- 脚本机械提取：`collect-site-images.js` 从**内联 style 与 `<style>` 块**统计 hex/rgb 颜色频率，输出 `collected/<domain>/content/seo/colors.json`（top20 颜色 + 频次）。
- AI 归纳：结合 CSS 定义、图片主色（Pillow 采样）、UI 组件颜色、页面视觉，生成 color_scheme（primary/secondary/accent/background/text/button）。
- 区域权重：品牌 Logo 色 > 首页 Banner 主色 > 按钮/CTA 色 > 商品展示色 > 背景辅助色；优先保证 **品牌识别度 > 页面美观度 > 装修统一性**。
- 写入 `analysis.json` 的 `colorScheme` 与 `visualStyle` 字段（site-case.json 同步）。

## 3. 视觉风格判断

| 配色组合 | 风格 |
|---|---|
| 黑 + 金 | 高端/奢侈/精品 |
| 白 + 蓝 | 科技/企业/专业 |
| 黑 + 红 | 运动/力量/工业 |
| 米色 + 棕 | 自然/家居/手工 |
| 粉 + 浅色 | 女性/美妆/时尚 |

输出 `visual_style`（如 luxury_brand / tech_clean）+ `color_style`（如 black_gold）+ `emotion`（如 premium）。

## 4. 用户提供参考域名时的配色规则

- 用户指定网站配色 **70%** + 行业优秀网站配色趋势 **20%** + WaiMaoYa 默认设计规范 **10%**。
- 要求：保留品牌核心色与视觉调性；**不直接复制页面**；转换为 WaiMaoYa 装修组件可用的颜色变量（primaryColor/secondaryColor/buttonColor/backgroundColor）。

## 5. 无参考域名时的配色生成

AI 依据：行业属性 + 产品特点 + 客户群体 + 高质量竞品站统计 → 过滤低质量设计 → 生成推荐主题色（写入方案预览"配色方案"）。

## 6. 装修应用

- 方案预览阶段展示"配色方案 + 视觉风格"，用户确认（精细模式为阶段 2）。
- 装修时写入新模版 `config/settings_data.json` 与相关 section 颜色变量（配合 `theme-colors.js` 计算页面/插件配色）。
- 已建站修正：如用户后续提供品牌色/参考域名，按上述权重重算并重跑配色填充。

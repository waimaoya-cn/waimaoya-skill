# DIY 布局 (DIY Layout)

> 自定义页面装修卡片的布局渲染，包括：获取可用卡片列表、将装修配置渲染为 HTML。
> 用于自定义页面装修。

> 🎯 **选卡前先查卡片特性库**：见 [装修卡片特性库总入口](./theme/sections/index.md)（卡片特性/宽度模式/SEO/GEO/组合规则与 `select-section-combination.js` 评分脚本）。

## API 速查

| 操作 | 接口路径 | 文档 |
|------|----------|------|
| 可添加的 Section 列表 | `GET /api/skill/theme-liquid/get-page-content-diy-navigation-add-sections` | [get-page-content-add-sections.md](./diy-layout/get-page-content-add-sections.md) |
| 装修配置 → 渲染 HTML | `POST /api/skill/theme-liquid/get-liquid-html` | [get-liquid-html.md](./theme/api/get-liquid-html.md) |

## 典型流程

```
1. getAllowedSections(themeId, 'content_for_layout', 'page')
   → 获取 34 个可用卡片类型（static + css）

2. 构建 description_json（sections + order）

3. getLiquidHtml({ page_type: 'page', diy_config: description_json })
   → 渲染 body_html = content_for_layout + js_code

4. page/create 或 page/update 提交 body_html + description_json
```

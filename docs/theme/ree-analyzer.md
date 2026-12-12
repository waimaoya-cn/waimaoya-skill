# 网站分析器（REE Analyzer）

> 对应 workflow-ree 的 Step 1-4。**本层只做机械提取，不做语义判断**——DOM→Theme 的语义转换由蓝图层（`ree-blueprint.md`）完成。

## 工具

```bash
node scripts/theme/ree-analyze.js <url> [--out=<file>] [--chrome=<path>]
```

- 依赖：Chrome（自动探测 Windows/macOS/Linux 常见路径，可 `CHROME_PATH` 覆盖）；无额外 npm 依赖。
- 抓取：headless Chrome `--dump-dom`（virtual-time 15s 等待 JS 渲染）。
- 输出：stdout 精简摘要；`--out` 写全量 JSON。

## 1. Analyze Website（Step 1）

- 抓取渲染 DOM + 提取标题/正文/图片/链接/区块。
- 组件切片：`header` / `footer` / 每个 `<section>`，输出 class、标题、文本摘要、图片数、链接数。
- 图片清单：`<img src/srcset/data-src>` + CSS `background-image`，去重、排除占位图，上限 40 张（供 Phase 4 下载上传）。
- 降级模式：抓取失败（反爬/超时）→ 请用户提供首页截图 + 页面清单，AI 按截图人工分析。

## 2. Website Classification Score（Step 2）

- 信号表：`docs/theme/classify-signals.json`（可编辑权重/新增信号，不改脚本）。
- 规则：全文（去标签）匹配信号 patterns，命中次数 × weight（单信号最高计 3 次）累加 → 归一化百分比。
- 输出：`percentages` + `dominant` + `hybrid`（次高分 ≥20%）。
- 模版落点：dominant=b2b → `new_default_theme_b2b`；其余（含 hybrid 默认）→ `new_default_theme`；蓝图评审可切换。

## 3. Extract Design System（Step 3）

- 颜色：提取 style 块 + 内联 style 中的 hex，**过滤中性色（黑白灰）**，保留品牌色 top 12。
- 字体：`font-family` 高频值 + Google Fonts `fonts.googleapis.com` 检测（映射到 waimaoya `font_picker`/Font URL）。
- 布局：常见 `max-width`（容器宽度）、`border-radius`（圆角节奏）。
- 输出 design JSON → 蓝图层/生成层映射为 `settings_data.json` color_schemes + `settings_schema.json` 字体。

## 4. Extract Components（Step 4）

- 仅切片 + 线索：每区块给 `guess`（product/contact/brand/social-proof/faq/newsletter/content/business/generic）。
- **`guess` 只是线索，不是最终语义**；最终 type/purpose 由 AI 蓝图解读确定。

## 输出 JSON 结构

```json
{
  "meta": { "url": "", "title": "", "domSize": 0, "fetchedAt": "" },
  "classification": { "scores": {}, "percentages": {}, "dominant": "b2c", "hybrid": [], "matched": [] },
  "design": { "colors": [], "fonts": [], "googleFonts": [], "containerWidth": null, "radiusTop": [] },
  "components": [ { "label": "section", "selector": "section", "class": "", "heading": "", "text": "", "images": 0, "links": 0, "guess": "" } ],
  "images": [ { "src": "", "alt": "" } ]
}
```

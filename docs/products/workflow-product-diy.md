# 商品描述内容模版装修 Workflow

> 🚨 **商品描述装修与自定义页面装修是两个完全独立的工作流**。商品描述仅使用商品图片、不做 AI 生图；页面装修使用 AI 生图或本地图片。两者不可混用概念。

> 通过 Liquid 装修卡片（sections/blocks）构建商品描述（`body_html`）的内容区。
> 
> 本质与**模版装修-页面内容部分**（如 `templates/home.json`）完全同构：
> 读取 `sections/{type}.liquid` → 解析 `{% schema %}` → 构建 `description_json` → 渲染 HTML → 提交。
> 
> 仅适用于 `description_json_status=1`。`status=2` 直接用 `body_html`，不走本工作流。

> 🚨 **入口铁律**：本文件只在用户明确指定“商品描述内容部分使用模板装修”时进入。普通商品创建、文件导入、智能建站商品创建均默认直接生成 HTML，并使用 `description_json_status=2`；不得由 Agent 根据品类或示例自动开启装修。进入前必须用 `content-mode-choice.js record --entity=product` 记录当前会话的用户原始指令。
> 
> ⚠️ **本工作流不单独调用**，作为 `product/create` 或 `product/update` 的子流程嵌入使用。
>
> 📌 与 [自定义页面内容装修](../page/workflow-page-diy.md) 高度类似，核心差异是 `page_type="product"` 和存储位置不同。
> 🎯 **选卡组合先查卡片特性库**：见 [装修卡片特性库总入口](../theme/sections/index.md)（覆盖 Mirox B2C 87 张卡片：特性/宽度模式/SEO/GEO/组合规则，可用 `select-section-combination.js` 快速生成组合）。


---

## 装修模式

> 🚨 **IR #18（商品隔离）**：每一次商品描述装修**完全从零开始**。禁止保留/混入之前对话中其他商品的标题、卖点、关键词、卡片内容、图片描述、Prompt 等任何残留信息。每个商品的关键词解析、发散思维、大纲生成必须基于**当前商品的标题和内容**，完全独立。生成前自检：本次生成的内容中是否出现了不相关的历史商品词汇？若有则全部剔除重新生成。

| 模式 | 说明 |
|------|------|
| 🌴 **宽松模式** | AI 自由选择卡片组合，可增删卡片、调整结构 |
| ⭐ **严格模式**（默认） | 从 `docs/products/samples/{identity}/` 匹配最佳示例，替换文字/图片 |
| 🔄 **商品复用模式** | 通过商品 ID 读取 `description_json`，替换文字 + 图片 |

## 图片模式

> 🖼️ 商品描述装修**仅使用商品图片**，不做 AI 生图。图片可通过缩放、裁剪、旋转等微处理后填入装修卡片。

### 图片分配规则（去重策略）

| 优先级 | 规则 |
|:--:|------|
| 1 | 同一张卡片内 **不同图位不重复**（如 image-with-text 的 image 和 image_2 用不同图） |
| 2 | 图片充足时 **跨卡片也不重复**（每张商品图只用一次） |
| 3 | 图片不足时 **允许跨卡片复用**，但优先填满所有图位 |
| 4 | 单卡片内多图位（如 icon-box 的 4 个 icon）**强制不重复**，不够则部分留空 |

```
分配算法：
1. 统计总图位数 M，商品图数 N
2. N ≥ M → 每张图用一次，不重复
3. N < M → 先每图用一次，再按顺序循环分配剩余图位
4. 同一卡片内检测重复 → 替换为下一张可用图
```

### 图片微处理

| 处理 | 说明 |
|------|------|
| 缩放 | 等比缩小/放大到目标尺寸，保持比例 |
| 裁剪 | 居中或智能裁切到目标宽高 |
| 旋转 | 小角度旋转矫正（≤5°），不翻转 |
| 格式转换 | 转为 WebP 格式 |

### 宽松模式选卡约束

> 宽松模式虽然自由，但有硬性约束防止选到不合适的卡片：

| 约束 | 说明 |
|------|------|
| 🚫 禁止 dynamic | 禁止任何含 `data-select` 的卡片（如 `collection-list`、`product-tabs`、`blog-posts`） |
| 🚫 禁止 form/addon | 禁止 `contact-form`、`newsletter`、第三方插件卡片 |
| ✅ 优先无图卡片 | `rich-text`、`collapsible-tabs`、`specifications` 优先 |
| ✅ 图文比例 ≤ 1:2 | 每 1 个有图卡片至少搭配 2 个无图卡片，避免全是图 |
| ✅ 总数 ≤ 8 cards | 商品描述不是首页，6-8 个 section 是合理上限 |

---

## 模式分流

```
用户请求"商品描述用模版装修生成"
│
├─ 创建新商品 + 装修 → 🆕 先创建后装修
│    ├─ Step AC.1: product/create（description_json_status=2，先建裸商品）
│    ├─ Step AC.2: product/info → 获取 product_id + handle + 图片
│    ├─ Step 1-3: 正常装修流程
│    ├─ Step 4-6: 构建 description_json + 匹配图片 + 渲染 HTML
│    └─ Step 7: product/update（全量更新，写入装修内容）
│
├─ description_json_status=2 → 直接用 body_html，不走本工作流
│
└─ description_json_status=1 → 走本工作流（更新已有商品）
    │
    ├─ 用户指定「复用商品 ID xxx」→ 🔄 商品复用
    │    ├─ 0: product/info → 读 description_json + 结构分析
    │    ├─ 3a: 收集标题/产品信息/本地图片
    │    ├─ 3b: 源结构预览 + 替换清单 + 确认 🛑
    │    └─ 确认 → Phase 2 执行
    │
    └─ 已明确要求模板装修 → ⭐ 严格 / 🌴 宽松
         ├─ 3a: 收集产品信息/模式/图片
         ├─ 3b: 发散→大纲→卡片分配→Top 5→确认 🛑
         └─ 确认 → Phase 2 执行
```

---

## 🔴 Iron Rules

| # | 规则 |
|---|------|
| IR #1 | 架构检查先 — `shop_theme_identity` 必须以 `new_` 开头 |
| IR #2 | 99% 用 static 卡片 — 通过 `get-page-content-diy-navigation-add-sections(page_type=product)` 的 `static` 数组 |
| IR #3 | 二段式提交 — Step 3b 🛑 阻断，未确认不得执行。确认表规范见 IR #24 |
| IR #4 | `lang_params` 始终 `{}`（空对象），严禁 `[]` |
| IR #5 | 不做多语言 — `text` 用默认语言，`lang_params: {}` |
| IR #6 | body_html = `content_for_layout` + `js_code` |
| IR #7 | 提交三联：`description_json_status=1` + `description_json={...}` + `body_html=...` |
| IR #8 | 图片 src 只填 path，不含 CDN 域名 |
| IR #9 | cardID = section key（必须一致） |
| IR #10 | name 对象从 API 定义复制，不编造 |
| IR #11 | 图片字段必须含 `width`/`height`/`ratio`，缺一不可 |
| IR #12 | 图片 `alt.lang_params` 始终为 `{}`，严禁 `[]` |
| IR #13 | 所有配置项必填 — `select` 下拉条必须选值（取第一个 option 的 value），`language_input` 必须填值，`range` 取 default，`checkbox` 填 true/false，`image_picker` 先留空 |
| IR #14 | 文本用默认语言 — 所有 `text` 内容使用 `system-setting/basic-get` 返回的 `language` |
| IR #15 | 保存后显示 URL — 提交成功后必须显式输出干净的正式商品 URL；内部效果验收每次用 preview-url.js 生成新签名地址，临时凭证不进入公开链接或长期报告 |
| IR #16 | 保存后自检 — 浏览器预览 → 截图检查间距/字体/图片 → 最多修复 3 次 |
| IR #17 | 宽松模式约束 — 禁止 dynamic/form/addon，优先无图卡片，图文比 ≤ 1:2，总数 ≤ 8 |
| IR #18 | 🔴 商品隔离（最高优先级）— 每一次商品描述从零生成，不受历史对话中其他商品内容影响 |
| IR #19 | `description_json` 必须含 `order` — 顶层必须有 `{"sections": {...}, "order": [...]}`，缺 `order` 则模板不渲染 |
| IR #20 | 产品图宽高必须本地计算 — `product/info` 返回的图片宽高为 0 时，必须 `downloadSync` 到本地临时目录，用图片文件头读取真实宽高 |
| IR #21 | 渲染 API 路径固定 — `POST /api/skill/theme-liquid/get-liquid-html`，body 字段名 `diy_config`（非 `page_data`） |
| IR #22 | 预览 URL 最终输出 — 每次提交成功后明确给出正式商品 URL；签名 URL 仅供当次内部验收，不把预览成功当作发布页已更新 |
| IR #23 | 确认表必含 4 项 — `📝 内容语言` + `产品标题` + 装修模式 + 示例模板（严格模式）。粗体=默认。未确认不得执行 Phase 2 |
| IR #24 | block type 必须匹配 schema — 从预提取 schema 或 .liquid 文件的 `max_blocks[].type` 读取正确 type 名。常见：collapsible-tabs 用 `"item"`，icon-box 用 `"iconbox"`，image-with-text-1 用 `"item"` |
| IR #25 | 图片去重分配 — 同卡片内图位不重复；图片充足时跨卡片不重复；不足时允许跨卡片复用但同卡内仍强制不重复 |
| IR #26 | 入口证据 — 用户未明确指定商品描述模板装修时禁止进入本工作流；创建默认直接 HTML + status=2，模板例外必须有当前会话证据 |

---

## 🆕 创建商品 + 模板装修（特殊流程）

> 用户要创建新商品并同时装修描述内容时，**不可**直接调用 product/create 写入装修数据。
> 必须先创建裸商品 → 再装修 → 再更新。

### 流程

```
用户说「创建商品XXX，描述用模版装修」
│
├─ Step AC.1: product/create
│     description_json_status = 2（先不启用装修）
│     body_html = 用户提供的基本描述（不含装修 HTML）
│     返回 → product_id, handle
│
├─ Step AC.2: product/info?id={product_id}
│     获取完整商品数据（images/variants/options/handle）
│
├─ Step 1–6: 正常装修流程
│     用 product/info 返回的标题/图片/信息进行装修
│     构建 description_json → 匹配图片 → 渲染 body_html
│
├─ Step 7: product/update
│     description_json_status = 1
│     body_html = 渲染后的 HTML
│     全量更新（含 images/variants/options）
│
└─ Step 7: 显示 URL
      {site}/products/{handle}（内部验收另行运行 preview-url.js --path=/products/<实际handle>）
```

**Step AC.1 — product/create payload 示例**：

```json
{
  "product": {
    "title": "用户提供的标题",
    "body_html": "<p>基本描述内容</p>",
    "description_json": {},
    "description_json_status": 2,
    "type": 1,
    "status": 1,
    "vendor": "",
    "variant_need_image": 2,
    "variant_show_image": 3,
    "inventory_police": 1,
    "inventory_police_type": 1,
    "meta_is_edit": 2,
    "translate_type": 3,
    "template_type": "",
    "params_json": [],
    "params_json_status": 2,
    "short_description_json": []
  },
  "images": [...],
  "variants": [{ "price": "9.99", "qty": 100, "weight": "0.5", "weight_unit": "kg" }]
}
```

### 关键约束

1. 创建时 **description_json_status 必须为 2**，body_html 为纯文本或简单 HTML
2. 创建后**立即 product/info** 获取 product_id/handle/images
3. 装修完成后用 **product/update 全量更新**（非 create）
4. update 时必须带 images/variants/options（从 product/info 获取的完整数据）

---

## Step 0: 架构检查

```bash
node scripts/proxy/api-call.js GET /api/skill/base/init
```

| 字段 | 判断 |
|------|------|
| `shop_theme_identity` | 以 `new_` 开头 → ✅；否则 → ❌ 退出 |
| `shop_type` | `10`=B2C → `new_default_theme`；`20`=B2B → `new_default_theme_b2b` |
| `shop_theme_identity` 为其他 `new_*` | ❌ 退出「未知模版类型，当前 skill 不支持」 |

### 0a. 获取默认语言

```bash
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get
# → data.language 为店铺默认语言代码（如 en/zh/fr）

# 0b. 渲染预览检查（Phase 1 前必跑；失败禁止继续）
node scripts/theme/ensure-render-preview.js
```

> 所有文字 content 使用此语言。`text` 字段填此语言内容，`lang_params: {}`。
> ⚠️ 展示语言时只用代码，不用国旗 emoji：`en (English)` 而非 🇬🇧。
> **渲染预览检查**：通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

---

## Step 1: 获取 theme_id

```bash
node scripts/proxy/api-call.js GET /api/skill/theme/get-shop-theme-list
# → 取 is_default=1 的记录 → theme_id (B2C: new_default_theme, B2B: new_default_theme_b2b)
```

### 1b. 读取全局配色方案（强烈推荐）

> 🚨 装修卡片的 `color_scheme` 配置项的值**必须来自模版全局配置**，不能自己编造方案名。

```bash
'{"theme_id":"{id}","dir_name":"config","file_name":"settings_data.json"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content
```

从 `data.file_content.content` → `JSON.parse` → `current.color_schemes` 获取所有可用方案。

#### color_schemes 结构

每个方案是一个 key → `{settings: {...}}` 对象，包含 18 个颜色字段：

```json
{
  "color_schemes": {
    "default": {
      "settings": {
        "background": "#FFFFFF",
        "background_secondary": "#F5F5F5",
        "background_gradient": "",
        "text": "#222222",
        "subtext": "#666666",
        "heading_text": "#111111",
        "button": "#222222",
        "button_label": "#FFFFFF",
        "outline_button_label": "#222222",
        "button_hover": "#444444",
        "button_text_hover": "#FFFFFF",
        "price_sale": "#DA3F3F",
        "price_regular": "#222222",
        "form_field": "#FFFFFF",
        "form_field_label": "#222222",
        "tooltip": "#222222",
        "tooltip_label": "#FFFFFF",
        "border": "#E5E5E5"
      }
    }
  }
}
```

#### 18 个颜色键含义

| 颜色键 | 影响范围 |
|--------|----------|
| `background` | 卡片主背景色 |
| `background_secondary` | 次背景色（内卡片、标签底色） |
| `background_gradient` | 渐变背景（空=纯色） |
| `text` | 正文文字色 |
| `subtext` | 次要文字色（标签、日期） |
| `heading_text` | 标题文字色 |
| `button` | 按钮背景色 |
| `button_label` | 按钮文字色 |
| `outline_button_label` | 描边按钮文字色 |
| `button_hover` | 按钮悬停背景色 |
| `button_text_hover` | 按钮悬停文字色 |
| `price_sale` | 促销价格色 |
| `price_regular` | 常规价格色 |
| `form_field` | 表单输入框背景色 |
| `form_field_label` | 表单输入框文字色 |
| `tooltip` | 提示框背景色 |
| `tooltip_label` | 提示框文字色 |
| `border` | 边框颜色 |

#### 内置方案速查

| 方案 key | 大致外观 | 适用场景 |
|---------|---------|----------|
| `"default"` | 白底黑字 | 通用标准，最常用 |
| `"dark"` | 黑底白字 | 科技风、现代感 |
| `"footer"` | 浅灰底深字 | 底部、低调区块 |
| `"badge-hot"` | 紫红底白字 | 公告栏强调 |
| `"badge-new"` | 青色底白字 | 新品标签 |
| `"badge-sale"` | 红色底白字 | 促销标签 |

> ⚠️ **使用前必须从 API 读取确认**。`settings_data.json` 中可能还有用户自定义方案（如 `scheme-xxx`），不要凭记忆猜方案名。

#### 选择策略

商品描述装修中，所有 section 的 `color_scheme` 应**保持一致**：

```json
// ✅ 推荐：全部用 null（继承模版默认配色）
"color_scheme": null

// ✅ 也可以：统一用 "default"
"color_scheme": "default"

// ❌ 禁止：混用不同方案
{ "color_scheme": "default" }, { "color_scheme": "dark" }  // 冲突！
```

> `null` 最安全 — 卡片不设独立配色，继承模版全局默认方案。

### 1c. custom_css 和 custom_class（高级定制）

> 每个装修卡片都有 `custom_css` 和 `custom_class` 两个配置项。优先用 schema 配置项（`padding_top`、`color_scheme` 等），只在配置项无法达到效果时才使用。

#### custom_css

直接写入 `<style>` 标签注入到该 section 的 HTML 中。

```json
"custom_css": ".my-section-title { font-size: 1.2rem; margin-bottom: 8px; }"
```

> ⚠️ `custom_css` 是注入到页面的原始 CSS，作用域为当前 section。避免使用过于宽泛的选择器，防止影响其他 section。

使用场景：
- 微调某个 section 内特定元素的样式
- 覆盖模版默认样式（如字体大小、颜色、间距）
- 不需要修改全局模版文件的小改动

#### custom_class

附加到 section 外层 `class` 属性的 CSS class 名。需要模版中有对应的 CSS 定义。

```json
"custom_class": "hero-fullscreen"
```

> ⚠️ `custom_class` 的值会附加到 `<div class="section-xxx my-custom-class">`。如果模版中没有对应 CSS，则无效。

使用场景：
- 在模版 CSS 中预定义了特殊布局 class（如 `"hero-fullscreen"`、`"bg-gradient"`）
- 需要给某个 section 加特殊标记供 JS 选择

#### 默认值

```json
"custom_class": null,    // 不加 class
"custom_css": ""          // 不注入 CSS
```

> 📌 完整参考：[../theme/section-config-gotchas.md](../theme/section-config-gotchas.md)

---

## Step 2: 获取可用卡片 + 读取 Schema

### 2a. 获取可用卡片列表

```bash
'{"theme_id":"{id}","page_type":"product"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-page-content-diy-navigation-add-sections
```

从 `data.sections.section_arr.static` 获取可用静态卡片类型列表。

> ⚠️ `page_type` 是 `"product"`（不是 `"page"`）。

### 2b. 获取卡片 Schema（理解可配置字段）

**核心：每个卡片类型对应一个 `sections/{type}.liquid` 文件，其 `{% schema %}` 定义了所有可配置字段。**

有两种方式获取 schema：

#### 方式一：预提取 Schema（优先）

`docs/theme/schemas/{identity}/` 下已预提取每个卡片的 schema JSON：

```
docs/theme/schemas/new_default_theme/rich-text.json
docs/theme/schemas/new_default_theme/image-with-text.json
docs/theme/schemas/new_default_theme/specifications.json
...
```

直接读取对应 JSON 即可了解该卡片的所有 settings/blocks/presets。

#### 方式二：实时读取 .liquid 文件（回退）

```bash
'{"theme_id":"{id}","dir_name":"sections","file_name":"rich-text.liquid"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content
```

从 `data.file_content.content` 中提取 `{% schema %}...{% endschema %}` 之间的 JSON。

> 📌 Schema 语法参考：**[../theme/liquid/schema/schema-basic.md](../theme/liquid/schema/schema-basic.md)**
> 📌 Schema 类型参考：**[../theme/liquid/schema/schema-values.md](../theme/liquid/schema/schema-values.md)**
> 📌 预提取 Schemas：**[../theme/schemas/new_default_theme/](../theme/schemas/new_default_theme/)**
> 📌 **Schema→description_json 完整映射表** → **[product-diy-config.md](./product-diy-config.md)**（字段类型→值格式、构建规则）
> 📌 字段名陷阱：**[product-diy-gotchas.md](./product-diy-gotchas.md)**

---

## Step 3: Phase 1 — 二段式提交

> 🛑 **硬性阻断点**。必须先展示完整确认信息，等用户明确说「确认」后才能执行。
> 与 [Page DIY 二段式提交](../page/workflow-page-diy.md) 模式一致。

### Step 3a: 第一段 — 信息收集

> 只有用户已经明确要求商品描述模板装修后才执行本节；模板子模式未指定时默认严格，不额外询问。用户未明确要求模板装修时直接 HTML 创建商品。

**🆕 创建商品时**收集：

> 🚨 创建商品 + 装修 → 走 [🆕 创建+装修流程](#-创建商品--模板装修特殊流程)：先 product/create（status=2）→ product/info → 装修 → product/update。
> 以下收集步骤用于**已经创建后**的装修确认阶段。

| 场景 | 输入 | AI 需要做什么 |
|------|------|-------------|
| 只有标题 | 如「Robot Vacuum X1」 | **完整发散**：解析关键词 → 推理品类/卖点/场景 → 生成内容大纲 |
| 标题 + 描述 | 如「Robot X1」+「智能扫地机器人，激光导航」 | **融入发散**：基于用户描述扩展为更丰富的卖点/参数/场景 |

> ⚠️ 两种情况都必须走发散思维流程（3b-0）。区别在于：有用户描述时，将其作为发散的基础材料融入，而非从头推理。

**📝 更新商品时**收集：

1. **先调用 `product/info` 获取现有数据**：
   ```bash
   node scripts/proxy/api-call.js GET "/api/skill/product/info?id={id}"
   ```
   获取已有信息作为发散基础：
   - `data.title` → 产品标题
   - `data.body_html` / `data.description_json` → 现有描述（了解当前风格）
   - `data.spu` / `data.vendor` → 产品编码/品牌
   - `data.variants[0].price` → 价格区间

2. **修改意图** — 用户要改什么？
   - 「全量替换描述」→ 基于现有标题+数据，重新发散 → 全新 description_json
   - 「只改图片」→ 保留现有 description_json 结构，只清空图片重做
   - 「只改部分内容」→ 修改 description_json 中指定 section 的文字

> 🤖 **自动模式检测**：
> - 用户说「复用商品 ID xxx」→ 🔄 商品复用
> - 用户说「宽松」→ 🌴 宽松
> - 已明确要求模板装修，其余子模式未指定 → ⭐ 严格（默认，不询问）

---

### Step 3b: 第二段 — AI 确认计划

> 🚨 三种模式各有不同的确认内容（见下方各小节）。

#### 3b-0. 发散思维 → 内容大纲 → 卡片分配（必须最先做）
> 🚨 **模块角色先行（v6.102，规范见 [content-quality.md](../theme/content-quality.md)）**：卡片分配后、写内容前，为每张卡定义 `module_goal / target_customer_question / content_angle / required_information`；同一描述内每卡回答不同买家问题、角度不同，禁止同义重复；Feature/参数描述 40-80 词且含具体信息（参数/材料/工艺/价值），禁无事实营销词。

**三步流程**：

```
产品标题/信息
  ↓
① 发散思维 — 解析关键词 → 发散卖点 → 描述定位
  ↓
② 内容大纲 — 确定 section 数量 → 每个 section 讲什么 → 叙事连贯
  ↓
③ 卡片分配 — 大纲内容分配到具体装修卡片类型
```

**① 发散思维**

1. 解析标题关键词：逐个拆解产品名称中的每个词，理解其含义
2. 发散产品卖点：基于关键词列出 4-6 个内容维度（功能/体验/场景/品质/设计/参数）
3. 确定描述定位：这是什么样的产品描述？谁来看？传达什么价值？

**② 内容大纲**

| Section | 主题 | 核心信息 | 情绪 |
|:--:|------|---------|------|
| 1 | {钩子·吸引注意} | {一句话} | {情绪词} |
| 2 | {价值·展开介绍} | {一句话} | {情绪词} |
| 3 | {信任·数据支撑} | {一句话} | {情绪词} |
| 4 | {行动·购买理由} | {一句话} | {情绪词} |

**③ 卡片分配**

| Section | 内容 | 推荐卡片 | 理由 |
|:--:|------|---------|------|
| 1 | {钩子内容} | {slider / image-with-text / rich-text} | {为什么选} |
| 2 | {价值内容} | {rich-text / image-with-text-1 / icon-box} | |
| 3 | {信任内容} | {specifications / compare-highlight} | |
| 4 | {行动内容} | {collapsible-tabs / image-with-text} | |

> 🚨 如果用户只给了标题没给内容，必须完整走 ①②③ 三步。如果用户给了标题+内容，将用户内容融入发散结果。
>
> **示例输出**（「Robot Vacuum X1」→ 只有标题 → 完整发散）：
>
> ```
> 💡 内容发散 — "Robot Vacuum X1"
>
> 📖 关键词解析
> - Robot → 智能/自动化/AI/传感
> - Vacuum → 清洁/吸力/过滤/静音
> - X1 → 旗舰/第一代/高端定位
>
> 💭 发散卖点
> 1. 智能导航 — LIDAR 激光扫描 / 精准建图 / 路径规划
> 2. 强劲清洁 — 3000Pa 吸力 / 自动集尘 / HEPA 过滤
> 3. 便捷操作 — App 远程控制 / 语音助手 / 定时清扫
> 4. 持久续航 — 5200mAh 电池 / 150 分钟 / 自动回充
> 5. 静音设计 — 55dB 低噪音 / 夜间模式
> 6. 多场景适配 — 地毯增压 / 防跌落 / 越障 2cm
>
> 📍 描述定位
> - 类型：智能家居 科技产品描述
> - 受众：科技爱好者 / 家庭用户 / 品质消费者
> - 调性：专业科技感 / 数据说话 / 简洁有力
>
> 📝 内容大纲
>
> | Section | 主题 | 核心信息 | 情绪 |
> |:--:|------|---------|------|
> | 1 | 重新定义清洁 | 新一代智能扫地机器人，解放双手 | 惊艳 |
> | 2 | 智能大脑 | LIDAR精准建图，AI路径规划 | 信任 |
> | 3 | 清洁实力派 | 3000Pa吸力 + 自动集尘 + 多地面 | 震撼 |
> | 4 | 你的生活方式 | 远程App控制，静音无扰 | 向往 |
>
> 📐 卡片分配
>
> | Section | 内容 | 推荐卡片 | 理由 |
> |:--:|------|---------|------|
> | 1 | 首屏冲击·重新定义清洁 | image-with-text | 左图右文，产品亮相 |
> | 2 | LIDAR导航·智能大脑 | image-with-text-1 | 多图展示功能特性 |
> | 3 | 清洁实力·参数为王 | specifications + image-with-text | 数据+实拍双管齐下 |
> | 4 | 生活方式·静音无扰 | collapsible-tabs | FAQ+使用场景 |
> ```

#### 3b-1. 读取示例模板索引（严格模式）

```
根据 shop_theme_identity 读取对应 sample_product_data.json：
  └─ docs/products/samples/new_default_theme/sample_product_data.json (B2C)
  └─ docs/products/samples/new_default_theme_b2b/sample_product_data.json (B2B)
```

该 JSON 列出所有可用模板组（identity、名称、预览图、适用场景）。

#### 3b-2. 分析 → 评分匹配（严格模式）

根据产品信息对每个示例评分：

| 评分维度 | 权重 | 说明 |
|---------|:----:|------|
| 内容类型匹配 | 35% | 产品品类与示例场景的吻合度 |
| 卡片数量相似 | 25% | 计划卡片数与示例卡片数的接近度 |
| 卡片类型兼容 | 20% | 计划用到的卡片类型在示例中的覆盖率 |
| 风格匹配 | 15% | 示例风格与产品气质的匹配度 |
| 图片丰富度 | 5% | 示例中已有的图片数量 |

#### 3b-3. 严格模式确认表

```md
📋 商品描述装修方案 — {产品标题}

📦 产品画像
| 维度 | 内容 |
|------|------|
| 🏷️ 产品品类 | {产品类型，如「智能家居/扫地机器人」} |
| 🎨 描述风格 | {如「科技专业·深色质感·数据驱动」} |
| 👤 目标受众 | {如「科技爱好者 / 家庭用户 / 品质消费者」} |
| 💡 核心卖点 | {至少 3 个核心卖点} |
| 📝 内容语言 | {lang_code}（IR #14 强制使用店铺默认语言，不做翻译） |

💡 内容发散
（展示 3b-0 的结果：关键词解析 + 内容大纲 + 卡片分配）

📐 示例模板 Top 5（必须至少 5 个，含完整卡片数量）

| 排名 | 示例名称 | 卡片数 | 核心卡片类型 | 匹配度 |
|------|------|:--:|------|:--:|
| 🥇 | {name} | {N} | {type1, type2, ...} | ⭐⭐⭐⭐⭐ {0.XX} |
| 🥈 | {name} | {N} | {type1, type2, ...} | ⭐⭐⭐⭐ {0.XX} |
| 🥉 | {name} | {N} | {type1, type2, ...} | ⭐⭐⭐½ {0.XX} |
| 4 | {name} | {N} | {type1, type2, ...} | ⭐⭐⭐ {0.XX} |
| 5 | {name} | {N} | {type1, type2, ...} | ⭐⭐⭐ {0.XX} |

🎯 推荐 **{name}**：{匹配度 X.XX 分，一句话理由}

📐 最终卡片分配（确认后将使用的卡片序列）

| 顺序 | 卡片类型 | 用途 | 有图 |
|:--:|------|------|:--:|
| 1 | {card_type} | {用途说明} | 是/否 |
| 2 | {card_type} | {用途说明} | 是/否 |
| ... | ... | ... | ... |

⏸️ 请确认（粗体=默认）

| 项目 | 选项 |
|------|------|
| 产品标题 | **{当前标题}** / 输入自定义 |
| 示例模板 | **{推荐}** / {备选1} / {备选2} |
| 装修模式 | 宽松 / **严格** |

回复「确认」即执行 🚀
```

#### 3b-4. 宽松模式确认表

```md
📋 商品描述装修方案 — {产品标题}

📦 产品画像
| 维度 | 内容 |
|------|------|
| 🏷️ 产品品类 | {产品类型} |
| 🎨 描述风格 | {视觉调性} |
| 👤 目标受众 | {浏览者画像} |
| 💡 核心卖点 | {核心卖点} |
| 📝 内容语言 | {lang_code}（IR #14 强制使用店铺默认语言） |

🎨 装修模式：🌴 **宽松** ← AI 自由选卡，结构可调

💡 内容发散 + 📐 卡片组合

| 顺序 | 卡片类型 | 用途 | 有图 |
|:--:|------|------|:--:|
| 1 | {card_type} | {用途说明} | 是/否 |
| 2 | {card_type} | {用途说明} | 是/否 |
| ... | ... | ... | ... |

> 🚨 约束：禁止 dynamic/form/addon 卡片 · 图文比 ≤ 1:2 · 总数 ≤ 8

⏸️ 请确认（粗体=默认）

| 项目 | 选项 |
|------|------|
| 产品标题 | **{当前标题}** / 输入自定义 |
| 装修模式 | **宽松** / 严格 |

回复「确认」即执行 🚀
```

#### 3b-5. 🔄 商品复用模式确认表

> 用户指定「复用商品 ID {id}」触发。

**3b-5a. 读取源商品**

```bash
node scripts/proxy/api-call.js GET "/api/skill/product/info?id={source_product_id}"
```

验证：`description_json_status === 1` 且 `description_json` 非空 → ✅；否则回退严格模式。

**3b-5b. 结构分析 + 确认表**

```md
📋 商品描述装修方案 — {新标题}

📦 产品画像
| 维度 | 内容 |
|------|------|
| 🏷️ 产品品类 | {从源商品推断} |
| 🔄 复用源 | #{source_id}「{source_title}」· {N} sections · {M} 图片字段 |
| 📝 内容语言 | {lang_code}（IR #14 强制使用店铺默认语言） |
| 💡 替换策略 | 保留结构 → 替换文字 → 清空图片 → 商品图匹配填入 |

🔍 源商品 #{source_id} 结构预览

| 序号 | Section 类型 | Block 数 | 图片字段 |
|:----:|-------------|:------:|:------:|
| 1 | {type} | {N} | {M} |
| ... | ... | ... | ... |

⏸️ 请确认（粗体=默认）

| 项目 | 选项 |
|------|------|
| 产品标题 | **{新标题}** / 输入自定义 |
| 装修模式 | **🔄 复用 #{source_id}** / 严格 |

回复「确认」即执行 🚀
```

> 确认后进入 **[Step 4a](#4a--复用模式执行)**：克隆源 description_json → 替换文字 → 清空图片 → 匹配商品图 → 渲染 → 提交。

### 确认表通用规则

> 🚨 所有三个确认表都必须遵守：

| 规则 | 说明 |
|------|------|
| 必含 `📝 内容语言` | 展示 IR #14 的默认语言，用户有权知晓 |
| 必含 `产品标题` | 允许用户在确认时修改标题 |
| 粗体=默认 | 默认选项用 `**粗体**` 标识，用户只需回复「确认」即用默认 |
| 🛑 阻断 | 未确认不得执行 Phase 2。AI 必须等待明确的「确认」/「OK」/「Go」等肯定词 |
| 推荐行 | 严格模式必须显示 🎯 推荐行（含匹配度分数和理由） |

---

## Phase 2: 执行（用户确认后）

> ⚠️ 只有在 Step 3b 用户明确「确认」后才进入 Phase 2。

## Step 4: 构建 description_json

以示例为骨架（严格模式）或自由组装（宽松模式）：

```json
{
  "sections": {
    "rich-text-abc12345": {
      "type": "rich-text",
      "name": { "text": "富文本", "lang_params": { "en": "Rich text", "tw": "富文本" } },
      "settings": {
        "cardID": "rich-text-abc12345",
        "visibility": true,
        ...
      },
      "blocks": { ... },
      "block_order": [...]
    }
  },
  "order": ["rich-text-abc12345", ...]
}
```

> 📌 构建规则详见 **[product-diy-config.md](./product-diy-config.md)**。
>
> 🚨 **IR #13**：section settings 和 block settings 的**每个字段都要填值**。按 schema type 规则：
> - `select` → 取 options 默认值（第一个 option 的 value）
> - `range` → 取 default 值
> - `text`/`textarea` → 填实际内容或 `""`
> - `color_background` → 填 `null` 或 `"default"`
> - `checkbox` → 填 `true` 或 `false`（按设计意图）
> - `image_picker` → 先留 `src: ""`，Step 5 匹配商品图后回填
>
> 🚨 **IR #14**：所有 `text` 内容使用 `system-setting/basic-get` 返回的默认语言（如 `en` → 英文）。

### 4a. 🔄 复用模式执行

> 用户确认复用后，执行以下步骤。

**① 克隆源 description_json**

```bash
# 读取源商品 → 将 description_json 写出为文件
node scripts/proxy/api-call.js GET "/api/skill/product/info?id={source_id}"
# → data.description_json → 保存到 temp/_desc.json
```

> ⚠️ 必须将 `data.description_json` 的内容写出到 `temp/_desc.json`，后续步骤会读取这个文件。

**② 替换文字 + 清空图片**

```bash
# 从源商品克隆 description_json + 替换文字 + 清空所有图片 src
node scripts/products/fill-text.js temp/_desc.json --data=temp/_product_data.json --clear-images

# 或直接传参
node scripts/products/fill-text.js temp/_desc.json --title="新产品标题" --desc="新产品描述" --clear-images
```

> `fill-text.js --clear-images` 一键完成：① 替换文字 ② 将所有 `src: "/old/path"` 清空为 `src: ""`（保留 width/height/ratio 不变）。

**③ 保留结构不变**

- `sections` 的 key/type/name 不动
- `order` 不动
- `block_order` 不动
- 只替换文字 + 替换图片

**④ 继续 Step 5 匹配图片 → Step 6 渲染 → Step 7 提交**

与严格模式后续流程完全相同。

### 4b. 严格/宽松模式文字填充
> 🚨 **内容质量（v6.102）**：按 [content-quality.md](../theme/content-quality.md) 的模块角色与最低长度重写（产品介绍 150-300 词 / Feature 40-80 词 / FAQ 直接回答）；同页去重、评分 <80 重写；只写商品真实信息，不编造参数。

> 📌 **文字填充推荐**：使用预置脚本自动填充文本字段
> ```bash
> # 从数据文件填充
> node scripts/products/fill-text.js temp/_desc.json --data=temp/_product_data.json
>
> # 直接传参
> node scripts/products/fill-text.js temp/_desc.json --title="Robot Vacuum X1" --subtitle="Smart Cleaning" --desc="Advanced LIDAR..."
> ```
> 自动匹配：rich-text(标题/描述) + image-with-text-1(items→卖点) + specifications(spec→参数) + collapsible-tabs(item→FAQ)



---

## Step 5: 图片处理

> 🚨 仅使用商品图片。下载到本地获取真实尺寸 → 匹配目标卡位 → 缩放裁剪 → 填入。不涉及 AI 生图。匹配不够的图位留空。

#### 图片形态约束（禁止改变产品本体）

| 品类 | 禁止 |
|------|------|
| 服装 | 禁止改变领型/袖长/腰线/裙摆，禁止改面料纹理 |
| 3C数码 | 禁止改变产品形状/按键布局/接口位置，禁止曲面变形 |
| 家居 | 禁止改变产品轮廓/支撑结构，禁止材质塑料化 |
| 美妆 | 禁止改变瓶身形状/泵头设计，禁止颜色偏移 |

> ⚠️ 商品图处理后的文件为本地文件 → 上传用方式一（base64）；**若某图位直接使用在线 URL，必须用方式二 `img_url` 直传**（见 [upload](../base-images/upload.md)），禁止先下载再 base64。

**流程**：

```
1. downloadSync 所有商品图到 temp/product-imgs/
2. getImageSize 读取真实宽高
3. 按目标尺寸匹配：picW≥targetW 且 picH≥targetH 且 面积比<6 → cropAndCompress → 填入
4. 不满足条件的图位 → 留空（src: ""）
```

> 📌 尺寸匹配规则、下载流程、裁切算法详见 **[workflow-product-img.md](./workflow-product-img.md)**

---

## Step 6: 渲染 HTML

> 🚨 **IR #21**：渲染 API 为 `POST /api/skill/theme-liquid/get-liquid-html`，参数名 `diy_config`（**非** `page_data`）。

推荐使用构建脚本一键渲染：

```bash
node scripts/products/build-product-desc.js render temp/_product_filled.json
```

手动模式：

```bash
'{"page_type":"product","diy_config":DESC_JSON,"theme_id":{theme_id}}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-liquid-html
```

| 参数 | 值 | 说明 |
|------|-----|------|
| `page_type` | `"product"` | 商品描述渲染 |
| `diy_config` | `{sections, order}` | ⚠️ 必须含 `order` |
| `theme_id` | 从 Step 1 获取 | 如 `1056` |

返回 `content_for_layout` + `js_code`：

```
body_html = content_for_layout + js_code
```

> 🚨 **IR #6**：`js_code` 包含 Swiper 初始化等 JS，丢弃会导致交互缺失。

---

## Step 7: 提交

> 🚨 提交方式取决于场景：**创建+装修 → update** / **更新已有商品 → update**。
> 永远不通过 product/create 直接写入装修数据。

### 🆕 创建+装修场景（先创建后更新）

```
Step AC.1: product/create (description_json_status=2, body_html=简要描述)
  → product_id, handle
Step AC.2: product/info?id={product_id}
  → 完整商品数据
Step 1-6: 装修流程
  → description_json, body_html (渲染后)
Step 7: product/update (全量更新)
```

**product/update payload**：

```json
{
  "product": {
    "id": {product_id},
    "title": "...",
    "body_html": "<渲染后的 HTML>",
    "description_json": { "sections": {...}, "order": [...] },
    "description_json_status": 1,
    ...// 从 product/info 获取的全部 product 字段
  },
  "images": [...],    // 完整 images 数组（含 ID）
  "variants": [...],   // 完整 variants 数组（含 ID）
  "options": [...]     // 完整 options 数组（type=2 必填）
}
```

```bash
node scripts/proxy/api-call.js POST /api/skill/product/update --data temp/_product_payload.json
```

### 更新已有商品场景

直接从 product/info 开始，装修完成后 product/update：

```bash
node scripts/proxy/api-call.js GET "/api/skill/product/info?id={id}"
# → 装修 → product/update
node scripts/proxy/api-call.js POST /api/skill/product/update --data temp/_product_payload.json
```

> payload 格式与创建+装修场景相同：含 `product`（id + 所有字段 + body_html + description_json + status=1）+ `images` + `variants` + `options`。

> 📌 API 详情：**[product-create](./api/product-create.md)** / **[product-update](./api/product-update.md)**

### 商品 URL 格式

```
{店铺域名}/products/{handle}
```

- 店铺域名：从 `get-site-base-url` 的 `data.public_url` 获取（= 前台首页，**禁止写死示例域名**）
- `/products/`：固定路径前缀
- `handle`：商品的 URL handle（创建后从 `product/info` 获取）
- 正式链接保持干净；内部装修验收使用统一生成器自动添加短期凭证与新 key，核对实际页面 active/key；业务内容缓存仍走原逻辑

示例：
```
{public_url}/products/{handle}
```

> 🚨 **IR #15**：保存后必须显示完整正式 URL；内部验收另用新签名地址，不把短期凭证写进报告或网站内容。

---

## Step 8: 浏览器预览 & 视觉自检

> 🚨 **IR #16**：保存后必须通过浏览器自检，不可跳过。最多修复 3 次。

### 8a. 打开商品详情页

每次访问或重新验收前，生成商品页的新签名地址，再用真实浏览器打开：

```bash
node scripts/theme/preview-url.js --path=/products/<实际handle>
```

核对实际页面 active 与本次 key；CF 忽略 query、跳转丢参数、凭证失败均停止，不自动关闭缓存。Vue 模版不适用这两个 Liquid 缓存，沿用原流程。

**截图流程**：
1. `screenshot` 截取**全页面**（`fullPage: true`），获取纵向完整视图
2. 逐 section `scrollIntoView` + `screenshot` 单独截图，逐个检查
3. 用 `get_visible_text` 获取所有可见文字，检查内容完整性和语言

### 8b. 视觉质量自检（逐 section 检查）

> 🎯 **目标**：产品描述看着舒服、高级、待得住——用户说不上具体改了哪，但愿意多看几眼。

先截全页面 + 每个 section 单独截图，然后按五维度逐项检查。

**五维度自检表**：

| 维度 | 检查项 | 标准 | 修复方式 |
|------|--------|------|----------|
| 📏 间距 | section 上下间距 | 疏密有致，留足呼吸空间，不拥挤不松散 | `padding_top`/`padding_bottom`（推荐 40-80px） |
| 📏 间距 | 卡片排列节奏 | 从上往下滑动顺畅自然，节奏均匀 | `item_gap`/`column_gap`/`row_gap` |
| 📏 间距 | 图文留白 | 图片与文字之间有呼吸空间，不贴边 | section padding / 内容区 margin |
| 📏 间距 | 移动端适配 | 手机端间距等比缩放，不跑版 | `item_gap_mobile`/`column_gap_mobile` |
| 🔤 字体 | 标题力度 | 醒目有力，一眼抓住注意力（`h2` 用于主标题） | `heading_size` (`h1`-`h6`) |
| 🔤 字体 | 正文舒适度 | 易读不费眼，行距恰到好处，长文不跳行 | `text_size` (`large`/`medium`) |
| 🔤 字体 | 层级主次 | heading > subheading > description，主次分明 | 检查字号递减 |
| 🔤 字体 | 对比度 | 深底浅字/浅底深字，确保可读 | `text_color` (`black`/`white`) |
| 🎨 色彩 | 色调柔和 | 不刺眼不生硬，整体温润 | `color_scheme`（避免过饱和） |
| 🎨 色彩 | 重点突出 | 关键信息（按钮/标题）自然成为视觉重心 | `button_style: f-button--primary` |
| 🎨 色彩 | 辅助低调 | 副标题/描述比标题颜色浅，不抢眼 | 检查 text 层级色差 |
| 🎨 色彩 | 视觉重心 | 描述有明确视觉焦点，不散乱 | 首图应是最强视觉区 |
| 🧩 统一性 | 卡片风格 | 所有 section 浑然一体，无拼凑痕迹 | 统一 `color_scheme`/`container`/字体层级 |
| 🧩 统一性 | 配色连贯 | 从头到尾色调不跳跃，像同一套模具 | 所有 section 同色系 |
| 🧩 统一性 | 图片风格 | 商品图风格一致，无突兀感 | 按 IR #25 去重分配 |
| 🧩 统一性 | 按钮规范 | 同类型按钮样式一致 | 检查 `button_style` 统一 |
| 🌟 观感 | 首屏冲击力 | 打开第一眼就被吸引 | 高质量产品图 + 感染力标题 |
| 🌟 观感 | 浏览流畅 | 从上到下不停顿、不想跳过 | section 顺序合理，间距节奏好 |
| 🌟 观感 | 高级感 | 不廉价、不拼凑、不模板化 | 间距精调 + 配色统一 + 优质图 |
| 🌟 观感 | 停留意愿 | 看着舒服，愿意多看几眼 | 五维度全部达标即自然达成 |

> 📸 **检查方法**：全页面截图 + 逐 section 截图 → 对照上表逐项检查。发现问题 → 记录 section 和字段 → 修改 description_json → 更新 → 重新截图对比。

### 8c. 发现问题 → 修复循环

最多修复 **3 次**，每次修复后重新验证：

```
发现问题 → 修改 description_json → product/update → 浏览器验证（新签名地址，核对 active/key）→ 通过或达到 3 次上限
```

> ⚠️ 每次 product/update 后回读并重新生成签名地址验收；随机参数不能替代 active/key 核验，业务数据缓存不在此凭证绕过范围内。
> 修复完成后**必须再次显示最终商品 URL**。

---

## 参考文件索引

### 本工作流

| 文件 | 内容 |
|------|------|
| [product-diy-cards.md](./product-diy-cards.md) | 可用卡片类型 + schema 获取详解 |
| [product-diy-config.md](./product-diy-config.md) | description_json 结构 + 构建规则 |
| [product-diy-gotchas.md](./product-diy-gotchas.md) | 常见坑 + 避坑指南 |
| [product-diy-prompts.md](./product-diy-prompts.md) | 图片生成提示词规范 + 差异化视角矩阵 |
| [workflow-product-img.md](./workflow-product-img.md) | 图片处理子流程（下载→匹配→裁切→填入） |
| [samples/new_default_theme/](samples/new_default_theme/) | B2C 示例模板 |
| [samples/new_default_theme_b2b/](samples/new_default_theme_b2b/) | B2B 示例模板 |

### 外部引用（Liquid Schema 知识）

| 文件 | 何时看 |
|------|--------|
| [../theme/liquid/schema/schema-basic.md](../theme/liquid/schema/schema-basic.md) | 理解 schema 结构 |
| [../theme/liquid/schema/schema-items.md](../theme/liquid/schema/schema-items.md) | 理解 block/item 类型 |
| [../theme/liquid/schema/schema-values.md](../theme/liquid/schema/schema-values.md) | 理解配置值类型 |
| [../theme/schemas/new_default_theme/](../theme/schemas/new_default_theme/) | 预提取的 B2C 卡片 schema |
| [../theme/schemas/new_default_theme_b2b/](../theme/schemas/new_default_theme_b2b/) | 预提取的 B2B 卡片 schema |
| [../theme/section-config-gotchas.md](../theme/section-config-gotchas.md) | 卡片配置常见坑 |

### 外部引用（API）

| 文件 | 用途 |
|------|------|
| [../diy-layout/get-page-content-add-sections.md](../diy-layout/get-page-content-add-sections.md) | 获取可用卡片列表 |
| [../diy-layout/get-liquid-html.md](../theme/api/get-liquid-html.md) | 渲染 HTML |
| [../theme/api/file-content-get.md](../theme/api/file-content-get.md) | 读取 section .liquid 文件 |
| [api/product-create.md](./api/product-create.md) | 创建商品（🆕 创建+装修场景 Step AC.1） |
| [api/product-info.md](./api/product-info.md) | 获取商品详情（🆕 创建+装修场景 Step AC.2） |
| [api/product-update.md](./api/product-update.md) | 全量更新商品（装修完成后） |

### 类似工作流参考

| 文件 | 说明 |
|------|------|
| [../theme/workflow.md](../theme/workflow.md) | 模版装修工作流（页面内容部分逻辑同构） |
| [../page/workflow-page-diy.md](../page/workflow-page-diy.md) | 自定义页面装修（高度类似，`page_type` 不同） |

---

## 预置脚本速查

> 🛠️ 所有 JS 脚本已预先写好，skill 执行时直接调用，无需临时写代码。

| 脚本 | 用途 | 调用时机 |
|------|------|----------|
| `scripts/products/fill-text.js <desc> --data=...` | 自动填充文本字段到描述卡片 | Step 4 — 构建 description_json 后 |
| `scripts/products/build-product-desc.js render <desc>` | 渲染 body_html | Step 6 — 渲染 HTML |
| `scripts/products/build-product-desc.js submit <desc> --title=... [--id=...]` | 提交商品描述到 WaiMaoYa | Step 7 — 提交 |
| `scripts/proxy/api-call.js POST /api/skill/product/create` | 创建商品 | Step 7 |
| `scripts/proxy/api-call.js POST /api/skill/product/update` | 更新商品 | Step 7 |

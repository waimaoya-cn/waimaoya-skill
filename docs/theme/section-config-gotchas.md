# Section 配置陷阱与字段对照表

> 📌 **Agent 必读！** 不同 section type 的 schema 字段名和渲染逻辑不一致。本文档记录所有已知陷阱。

---

## 0. 核心铁律

1. **读 Schema 再构建** — 每个 section 的字段名唯一来源是 `sections/{type}.liquid` 中的 `{% schema %}`。**禁止凭记忆猜字段名。**
2. **Blocks vs Settings** — 判断内容来自 section-level settings 还是 blocks：
   - 读取 `.liquid` 文件 → 看 `{% for block_key in section.block_order %}` → 有 = 内容在 blocks 中
   - `rich-text`、`collapsible-tabs`、`page-faqs` 等 → 内容通过 **blocks** 渲染
   - `slider`、`image-with-text` 等 → 内容来自 **section settings**

---

## 1. 字段名不一致表（⚠️ 最容易出错）

| Section Type | 标题字段 | 副标题字段 | 描述字段 | 按钮字段 |
|-------------|---------|-----------|---------|---------|
| `slider` | `title` (block) | `subheading` (block) | `description` (block) | `button_text` (block) |
| `image-with-text` | `heading` | `subheading` | `description` | `button_label` |
| **`image-with-text-2`** | **`title`** 🌶️ | **`subtitle`** 🌶️ | **`text`** 🌶️ | `button_label` |
| `featured-collection` | `heading` | `subheading` | `description` | `button_label` |
| `icon-box` | `heading` (section) / `title` (block) | `subheading` / — | `description` (block) | `button_label` |
| `rich-text` | **blocks 渲染** 🔴 | blocks | blocks | blocks |
| `newsletter` | `heading` | `subheading` | `description` | `button_label` |
| `testimonials` | `heading` | `subheading` | — | — |
| `collapsible-tabs` | **blocks 渲染** 🔴 | — | — | — |

> 🌶️ `image-with-text-2` 的字段名完全不同：用 `title` 而非 `heading`，用 `subtitle` 而非 `subheading`，用 `text` 而非 `description`。

---

## 2. Section 内容来源

### 通过 Blocks 渲染（需要创建 blocks）
| Section Type | Block Types | 最少需要 |
|-------------|------------|---------|
| `rich-text` | `heading`, `text`, `button` | 至少 1 个 heading + 1 个 text |
| `collapsible-tabs` | `item` | 至少 2 个 |
| `page-faqs` | `faq_item` | 至少 3 个 |
| `gallery` | `image` | 至少 3 个 |
| `collage-tabs` | `tab` | 至少 2 个 |
| `custom-content` | `text`, `image`, `video`, `newsletter` 等 | 至少 2 个 |

### 通过 Section Settings 渲染（不需要 blocks）
| Section Type | 说明 |
|-------------|------|
| `slider` | 内容在 `blocks[slide_i].settings` 中 |
| `image-with-text` | 内容在 `settings.heading/subheading/description` |
| `image-with-text-2` | 内容在 `settings.title/subtitle/text` |
| `featured-collection` | 内容在 `settings.heading/subheading` |
| `newsletter` | 内容在 `settings.heading/subheading/description` |
| `icon-box` | section heading 在 settings，block 内容在各 block |
| `testimonials` | section heading 在 settings，block 内容在各 block |

---

## 3. `image-with-text-2` 必填配置

该 section 容易因缺少字段而渲染为空白窄条。以下字段必须设置：

```json
{
  "container": "w-full",        // 全宽（不是 "container-full"）
  "hero_size": "fullscreen",    // 高度（默认 "adapt" 会导致只有 160px）
  "use_content_above": true,    // 文字显示在图片上方（否则文字在图片下面）
  "show_overlay": true,         // 显示暗色遮罩
  "overlay_opacity": 45,        // 遮罩透明度（0-100）
  "overlay_color": "#000000",   // 遮罩颜色
  "text_color": "white",        // 文字颜色（white/black/inherit）
  "content_in_container": true, // 内容在容器盒内
  "content_position": "center middle",
  "text_alignment": "center",
  "title": {},                  // 不是 "heading"！
  "subtitle": {},               // 不是 "subheading"！
  "text": {}                    // 不是 "description"！
}
```

---

## 4. `rich-text` 块构建示例

```json
{
  "type": "rich-text",
  "blocks": {
    "heading_1": {
      "type": "heading",
      "settings": {
        "heading": { "text": "Your Title", "lang_params": {} },
        "heading_size": "h1"
      }
    },
    "text_1": {
      "type": "text",
      "settings": {
        "text": { "text": "<p>Your description here</p>", "lang_params": {} }
      }
    },
    "button_1": {
      "type": "button",
      "settings": {
        "button_text": { "text": "Shop Now", "lang_params": {} },
        "button_link": { "url_type": "", "url_value": "", "object_id": "", "object_title": "" },
        "button_style": "f-button--primary"
      }
    }
  },
  "block_order": ["heading_1", "text_1", "button_1"]
}
```

---

## 5. `icon-box` 美化建议

| 设置 | 默认值（丑） | 推荐值 |
|------|------------|--------|
| `card_style` | `"horizontal"` | `"vertical"` |
| `image_max_width` | `"60px"` | `"80px"` |
| `content_alignment` | `"start"` | `"center"` |
| `color_scheme` | `"default"` | 与主题协调的暗色方案 |

---

## 6. `slider` 全宽设置

```json
{
  "container": "w-full",         // 全宽（不是 "container-full"）
  "slideshow_height": "fullscreen"
}
```

---

## 7. Data-Select 专辑格式（⚠️ 最易出错，已验证！）

```json
{
  "collection": {
    "section_item_type": "product_collection_products",
    "section_item_param": { "id": 388 },
    "section_item_data": ""
  }
}
```

**两个关键点（都是已验证的错误源）**：
- `section_item_type` 必须是 `"product_collection_products"`（**带 `_products` 后缀**），不是 `"product_collection"`
- `section_item_param.id` 必须是 **数字**（如 `385`），不能是字符串 `"388"`

> 验证来源：对比模版 865（比基尼，产品正常显示）→ `section_item_type: "product_collection_products"`, `id: 385`（数字）

同样适用于 `featured-collection`、`collection-list`、`product-tabs`。

---

## 8. collection-list 图片（⚠️ 容易遗漏）

`collection-list` 的 `item_image` 是**独立装饰图**，不是从专辑数据自动获取的。必须 AI 生成并填入，不能跳过。

与 `featured-collection` 的区别：
- `featured-collection`：产品图片来自专辑内商品数据 → 不需要单独生成
- `collection-list`：`item_image` 是纯装饰图 → **需要 AI 生成**

---

## 9. 配色方案完整性检查

装修后必须检查所有引用 `color_scheme` 的位置：

| 位置 | 默认值 | 修复 |
|------|--------|------|
| 公告栏 `annoucement` | `"badge-hot"` (紫色!) | 改为主题色 |
| Header navigation | `"default"` | 通常保持 |
| Footer | `"footer"` (灰色!) | 改为主题深色 |
| 各 content section | `"default"` | 与主题协调 |
| `badge-hot` 方案值 | 紫色 (#B74A64) | 改为主题色 |

---

---

## 10. 数据选择器 auto-assign（🔥 铁律 D.30）

`decorate-images.js` 运行时会自动填充所有空的 `data-select` 字段。**Agent 无需手工设置专辑/商品引用**，脚本会自动处理。

### 四种 `section_item_type` 及自动分配策略

| `section_item_type` | 出现在 | 分配源 | 策略 |
|---------------------|--------|--------|------|
| `product_collection` | collection-list blocks | 商品专辑列表 API | 取最高 ID 专辑 |
| `product_collection_products` | featured-collection, product-tabs, collection-tabs | 商品专辑列表 API | 取最高 ID 专辑 |
| `blog_collection_articles` | blog-posts | 博客专辑列表 API | 取最高 ID 博客专辑 |
| `product` | testimonials, lookbook shop-this-look | 商品列表 API | 均匀轮询分配（不同字段分到不同商品）|

### 工作原理

`assignCollectionDataSelects()` 函数在 `decorate-images.js` 的两个代码路径中执行：
- **无图片时**: 早期 return 前调用（防止 image=0 时跳过）
- **有图片时**: Step 6a 中调用（图片填充后立即执行）

**核心逻辑**: 遍历 ALL settings 对象的每个 value → 检查是否含 `section_item_type` → 按类型取值填充。**不硬编码字段名**，所以 `collection`、`product_collection`、`select_collection` 等任意命名的字段都会被检测到。

### 🚨 Agent 注意事项

- **不要手工修改这些字段** — 脚本会自动填充，手工修改可能导致不一致
- **如果 API 获取不到资源**（如没有产品专辑），对应类型会跳过并打印警告
- **品牌 (`brand`) 类型**不会自动填充 — 需要预先创建品牌数据

---

## 11. `custom-content` text_card_with_image 的 `link` id 重复（🔥 模板源 bug）

> 来源：2026-08 深度检查 `docs/theme/schemas/*/custom-content.json` 与 liquid 源时确认。

`custom-content` 的 `text_card_with_image` block 中，**`link` 字段在 settings 里出现 2 次**：

| 位置 | id | label | type |
|------|----|-------|------|
| 第 3 个 setting | `link` | **卡片链接**（图片/卡片整体点击） | `url` |
| 第 13 个 setting | `link` | **按钮链接**（按钮点击） | `url` |

**影响**：装修脚本（fill-text / theme-edit 等）按 `settings.link` 匹配时，两个字段 id 相同会被混淆——设置"卡片链接"可能写入"按钮链接"，反之亦然。

**处理规则**：
- ⚠️ 这是**模板源文件 bug**（`sections/custom-content.liquid` 本身重复），生成器忠实复制，勿在 schemas 中"修复"（会与源漂移）
- 装修 `text_card_with_image` 时，如需设置链接，**先 get-file-content 查看该 block 的 settings 数组顺序**，按 label（"卡片链接"/"按钮链接"）区分，或只设置其中一个
- 长期：反馈 WaiMaoYa 修复模板（将按钮链接改名为 `button_link`）

---

> 📌 本文件由模版装修中发现的问题总结生成。
> 后续每次装修前，Agent 必须先阅读本文档。

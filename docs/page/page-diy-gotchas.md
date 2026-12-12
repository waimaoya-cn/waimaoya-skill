# Page DIY — 陷阱与字段对照表

> 构建 `description_json` 时常见的字段名不一致和渲染陷阱。
> 仅列出 static 卡片中出现的陷阱。dynamic/form/addon 卡片不在页面装修范围内。

---

## 0. 核心铁律

1. **读 Schema 再构建** — 每个 section 的字段名唯一来源是 `sections/{type}.liquid` 中的 `{% schema %}`。**禁止凭记忆猜字段名。**
2. **Blocks vs Settings** — 先读 `.liquid` 文件内容，判断内容来源：
   - 有 `{% for block_key in section.block_order %}` → 内容通过 **blocks** 渲染
   - 无 → 内容来自 **section settings**

---

## 1. 字段名不一致表

| Section Type | 标题字段 | 副标题字段 | 描述字段 | 按钮字段 |
|---|---|---|---|---|
| `slider` | `title` (block) | `subheading` (block) | `description` (block) | `button_text` (block) |
| `image-with-text` | `heading` | `subheading` | `description` | `button_label` |
| **`image-with-text-2`** | **`title`** 🌶️ | **`subtitle`** 🌶️ | **`text`** 🌶️ | `button_label` |
| `icon-box` | `heading` (section) / `title` (block) | `subheading` / — | `description` (block) | `button_label` |
| `rich-text` | **blocks 渲染** 🔴 | blocks | blocks | blocks |
| `newsletter` | `heading` | `subheading` | `description` | `button_label` |
| `testimonials` | `heading` | `subheading` | — | — |
| `collapsible-tabs` | **blocks 渲染** 🔴 | — | — | — |
| `image-with-text-1` | `heading` | `subheading` | `description` | `button_label` |
| `multiple-image-with-text` | `heading` | `subheading` | `description` | `button_label` |
| `scrolling-promotion` | `heading` | — | — | `button_label` (block) |
| `promotion-banner` | `heading` | `subheading` | `description` | `button_label` |
| `promotion-countdown-timer` | `heading` | `subheading` | — | `button_label` |

> 🌶️ `image-with-text-2` 最容易出错：三个字段名全不同。

---

## 2. 内容来源

### 通过 Blocks 渲染（必须创建 blocks 才有内容）

| Section Type | Block Types | 最少需要 |
|---|---|---|
| `rich-text` | `heading`, `text`, `button` | 至少 1 heading + 1 text |
| `collapsible-tabs` | `item` | 至少 2 个 |
| `gallery` | `image` | 至少 3 个 |
| `collage-tabs` | `tab` | 至少 2 个 |
| `custom-content` | `text`, `image`, `video`, `newsletter` 等 | 至少 2 个 |
| `icon-box` | `icon_box` | 至少 3 个 |
| `slider` | `slider_item` | 至少 1 个 |
| `banner-with-slider` | `slide` | 至少 1 个 |

### 通过 Settings 渲染（blocks 可为空）

| Section Type | 说明 |
|---|---|
| `image-with-text` | `settings.heading/subheading/description` |
| `image-with-text-1` | `settings.heading/subheading/description` |
| `image-with-text-2` | `settings.title/subtitle/text` |
| `newsletter` | `settings.heading/subheading/description` |
| `testimonials` | section heading 在 settings，评价内容在各 block |
| `promotion-banner` | `settings.heading/subheading/description` |
| `empty-space` | 无文字内容，只需调间距 |
| `custom-code` | `settings.custom_css` |

---

## 3. `image-with-text-2` 必填配置

```json
{
  "container": "w-full",
  "hero_size": "fullscreen",
  "use_content_above": true,
  "show_overlay": true,
  "overlay_opacity": 45,
  "overlay_color": "#000000",
  "text_color": "white",
  "content_in_container": true,
  "content_position": "center middle",
  "text_alignment": "center",
  "title": {},       // 不是 "heading"！
  "subtitle": {},    // 不是 "subheading"！
  "text": {}         // 不是 "description"！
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

| 设置 | 默认值 | 推荐值 |
|---|---|---|
| `card_style` | `"horizontal"` | `"vertical"` |
| `image_max_width` | `"60px"` | `"80px"` |
| `content_alignment` | `"start"` | `"center"` |

---

## 6. `slider` 全宽设置

```json
{
  "container": "w-full",
  "slideshow_height": "fullscreen"
}
```

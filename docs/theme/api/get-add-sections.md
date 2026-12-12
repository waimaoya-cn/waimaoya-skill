# 模版装修 — 可添加的 Section 列表

`POST /api/skill/theme-liquid/get-diy-navigation-add-sections`

获取 DIY 主题装修中可添加到页面的模块（sections）列表。包含所有可用模块的 type 名称、分类、多语言名称、card_type、预设 blocks 结构等。

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `theme_id` | string | 是 | 主题 ID |
| `sections_type` | string | 是 | section 分组名称。可选：`header-group`（头部）、`content_for_layout`（内容区）、`footer-group`（底部） |
| `page_type` | string | 是 | 页面类型，如 `home`、`product` |

## 请求示例

```bash
'{"theme_id":"832","sections_type":"header-group","page_type":"home"}' | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-diy-navigation-add-sections
```

## 响应

### 成功 (code=200)

```json
{
  "code": 200,
  "data": {
    "sections": {
      "section_arr": [
        "banner-with-slider", "blog-posts", "collection-list",
        "custom-code", "featured-collection", "gallery",
        "image-with-text", "newsletter", "rich-text", "slider", "video"
      ],
      "groups": {
        "empty_category": {
          "category": "",
          "sections": []
        },
        "6477351f...": {
          "category": { "text": "插件", "lang_params": { "en": "Plugin" } },
          "sections": []
        },
        "7f722e54...": {
          "category": { "text": "专辑", "lang_params": { "en": "Collection" } },
          "sections": [{ "type": "featured-collection", "name": {...}, "card_type": "dynamic", ... }]
        }
      }
    }
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 说明 |
|------|------|
| `section_arr` | 所有可添加 section 的 type 名称列表（仅名称） |
| `groups` | 按分类分组的 section 详情。key 为分组 ID，`empty_category` 表示未分类 |

### groups 分组对象

| 字段 | 说明 |
|------|------|
| `category` | 分类名称（多语言对象 `{text, lang_params}`）。`empty_category` 下为空字符串 |
| `sections` | 该分类下的 section 详情数组 |

### section 详情字段

| 字段 | 说明 |
|------|------|
| `type` | section 类型标识，对应 `section_arr` 中的值 |
| `name` | 显示名称（多语言对象） |
| `card_type` | 卡片类型：`static`（静态）、`dynamic`（动态数据）、`form`（表单）、`css`（CSS）、`addon`（插件）、`""`（无类型） |
| `category` | 所属分类（多语言对象） |
| `settings` | 预设配置项（结构因 type 而异） |
| `blocks` | 子块列表，每项含 `type` + `settings` |

## card_type 说明

| card_type | 含义 |
|-----------|------|
| `static` | 静态内容（文字、图片、按钮等） |
| `dynamic` | 动态数据（绑定专辑、商品等数据源） |
| `form` | 表单（联系表单、邮件订阅等） |
| `css` | CSS 代码模块 |
| `addon` | 插件模块（第三方提供的 section） |
| `""` | 无特殊类型标注 |

## 注意事项

1. `sections_type` 决定返回哪个区域的可用模块，不同区域可用的模块可能不同
2. `settings` 和 `blocks[].settings` 结构因 section 类型而异，添加 section 时需要提供完整结构
3. 多语言字段结构为 `{ text: "默认", lang_params: { "en": "...", "tw": "..." } }`
4. 获取到的 section 详情可用于构造"添加模块"的请求体

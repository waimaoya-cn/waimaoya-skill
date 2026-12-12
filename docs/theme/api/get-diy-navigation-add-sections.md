# 模版装修-得到可以增加的section列表

> 路径：`POST /api/skill/theme-liquid/get-diy-navigation-add-sections`

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 主题 ID |
| `sections_type` | string | 是 | 要获取的 section 分组名称。可选值：`header-group`（头部）、`content_for_layout`（内容区）、`footer-group`（底部） |
| `page_type` | string | 是 | 页面类型，如 `home`、`product` 等 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "sections": {
            "section_arr": [
                "affiliate-banner-card",
                "banner-with-slider",
                "blog-posts",
                "cascading-collection",
                "cascading-product",
                "collection-list",
                "collage-tabs",
                "collapsible-tabs",
                "contact-form",
                "countdown-timer",
                "custom-code",
                "custom-content",
                "empty-space",
                "featured-collection",
                "gallery",
                "hotspots-image",
                "icon-box",
                "image-with-text",
                "newsletter",
                "product-bundles",
                "product-tabs",
                "promotion-banner",
                "rich-text",
                "slider",
                "testimonials",
                "video-hero",
                "video"
            ],
            "groups": {
                "empty_category": {
                    "category": "",
                    "sections": []
                },
                "6477351f...": {
                    "category": {
                        "text": "插件",
                        "lang_params": { "en": "Plugin", "tw": "插件" }
                    },
                    "sections": []
                },
                "7f722e54...": {
                    "category": {
                        "text": "专辑",
                        "lang_params": { "en": "Collection", "tw": "專輯" }
                    },
                    "sections": []
                }
            }
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 模块数据 |
| `section_arr` | array | 所有可用 section 的 type 名称列表（仅名称，不含详情） |
| `groups` | object | 按分类分组的可用 sections 详情。key 为分组 ID（空字符串 key `empty_category` 表示未分类），value 为分组对象 |
| `category` | Object/string | 分类名称（多语言对象）。`empty_category` 分组此字段为空字符串 `""` |
| `sections` | array | 该分类下的 section 列表 |
| `text` | string | 分类默认语言名称 |
| `lang_params` | object | 分类多语言翻译，key 为语言简码，value 为翻译文本 |
| `type` | string | section 类型标识，对应 `section_arr` 中的值 |
| `name` | object | section 显示名称（多语言对象，结构同 `category`） |
| `card_type` | string | section 卡片类型。常见值：`static`（静态内容）、`dynamic`（动态数据，如专辑/商品）、`form`（表单）、`css`（CSS 代码）、`addon`（插件）、空字符串（特殊情况） |
| `category` | Object/string | 所属分类（多语言对象），与父级 `groups` 的 `category` 一致。`empty_category` 下的 section 此字段为 `""` |
| `settings` | object | section 的预设配置项，结构因 `type` 而异 |
| `blocks` | array | section 的子块列表，结构因 `type` 而异 |
| `type` | string | block 类型标识，含义因所属 section 的 `type` 而异 |
| `settings` | object | block 的预设配置项，结构因 block 的 `type` 而异 |

## 已知 card_type 说明

| card_type | 含义 |
|-----------|------|
| `static` | 静态内容模块（文字、图片、按钮等） |
| `dynamic` | 动态数据模块（绑定专辑、商品等数据源） |
| `form` | 表单模块（联系表单、邮件订阅等） |
| `css` | CSS 代码模块 |
| `addon` | 插件模块（第三方插件提供的 section） |
| `""` | 无特殊类型标记 |

## 注意
1. `sections_type` 决定返回哪个区域的可用模块，不同区域可用的模块可能不同
2. `section_arr` 是本节所有可用 section 类型的汇总名称列表
3. `groups` 中按分类组织 section 详情。`empty_category`（key 为空字符串）包含未归类的 section
4. `settings` 和 `blocks[].settings` 结构因 section 类型而异，添加 section 时需要提供完整的 settings 结构
5. 多语言字段（`name`、`category`）结构为 `{ text: "默认文本", lang_params: { "en": "...", "tw": "..." } }`
6. 获取到的 section 详情可用于构建"添加模块"的请求体，将选中的 section 数据提交到 `set-diy-navigation` 或类似 API

## 请求示例

### 请求体 JSON

```json
{
    "theme_id": "832",
    "sections_type": "header-group",
    "page_type": "home"
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/theme-liquid/get-diy-navigation-add-sections' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":"832","sections_type":"header-group","page_type":"home"}'
```

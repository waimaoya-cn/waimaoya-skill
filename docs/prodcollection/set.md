# 商品专辑列表-保存配置

> 路径：`POST /api/skill/addons-prodcollection/set`
> 保存「商品专辑列表」插件的配置信息，包含 3 个功能模块的开关状态与页面内容（自定义专辑过滤、商品专辑页、专辑列表页）

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `is_show_collection_list` | int | 是 | 是否显示专辑过滤列表：`1` 开启显示，`2` 关闭。开启后，前台商城专辑商品列表页面的过滤部分，将会看到自定义的专辑过滤列表（即 [自定义专辑过滤-列表](./custom-filter-list.md) 中的数据） |
| `show_collection_position` | int | 是 | 专辑数组列表显示位置：`1` 头部，`2` 尾部。当 `is_show_collection_list` 的值为 `1`（开启）时有效 |
| `is_show_collection_all` | int | 是 | 自定义专辑过滤下拉选择配置：`1` 显示商品专辑（所有商品），`2` 隐藏商品专辑（所有商品）。开启后，在专辑过滤下拉条里面，将会加入「商品专辑(所有商品)」 |
| `collections_status` | int | 是 | 商品专辑页（商品专辑-所有商品）状态：`1` 开启，`2` 关闭 |
| `collections_title` | Object | 条件 | 商品专辑页标题，支持多语言。当 `collections_status` 值为 `1` 时有效且**必填**；当 `collections_status` 值为 `2` 时不需要填写 |
| `collections_body_html` | Object | 条件 | 商品专辑页描述，支持多语言。当 `collections_status` 值为 `1` 时有效且**必填**；当 `collections_status` 值为 `2` 时不需要填写 |
| `collections_image` | String | 条件 | 商品专辑页图片。当 `collections_status` 值为 `1` 时有效且**必填**；当 `collections_status` 值为 `2` 时不需要填写。如果图片值不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回值 `api_base_url` 拼接得到图片的完整 url；想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md) |
| `collections_meta_title` | Object | 条件 | 商品专辑页 meta title，支持多语言。当 `collections_status` 值为 `1` 时有效且**必填**；当 `collections_status` 值为 `2` 时不需要填写 |
| `collections_meta_keywords` | Object | 条件 | 商品专辑页 meta keywords，支持多语言。当 `collections_status` 值为 `1` 时有效且**必填**；当 `collections_status` 值为 `2` 时不需要填写 |
| `collections_meta_description` | Object | 条件 | 商品专辑页 meta description，支持多语言。当 `collections_status` 值为 `1` 时有效且**必填**；当 `collections_status` 值为 `2` 时不需要填写 |
| `collections_list_status` | int | 是 | 专辑列表页（指定专辑）状态：`1` 开启，`2` 关闭 |
| `collections_list_title` | Object | 条件 | 专辑列表页标题，支持多语言。当 `collections_list_status` 值为 `1` 时有效且**必填**；当 `collections_list_status` 值为 `2` 时不需要填写 |
| `collections_list_body_html` | Object | 条件 | 专辑列表页描述，支持多语言。当 `collections_list_status` 值为 `1` 时有效且**必填**；当 `collections_list_status` 值为 `2` 时不需要填写 |
| `collections_list_image` | String | 条件 | 专辑列表页图片。当 `collections_list_status` 值为 `1` 时有效且**必填**；当 `collections_list_status` 值为 `2` 时不需要填写。如果图片值不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回值 `api_base_url` 拼接得到图片的完整 url；想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md) |
| `collections_list_meta_title` | Object | 条件 | 专辑列表页 meta title，支持多语言。当 `collections_list_status` 值为 `1` 时有效且**必填**；当 `collections_list_status` 值为 `2` 时不需要填写 |
| `collections_list_meta_keywords` | Object | 条件 | 专辑列表页 meta keywords，支持多语言。当 `collections_list_status` 值为 `1` 时有效且**必填**；当 `collections_list_status` 值为 `2` 时不需要填写 |
| `collections_list_meta_description` | Object | 条件 | 专辑列表页 meta description，支持多语言。当 `collections_list_status` 值为 `1` 时有效且**必填**；当 `collections_list_status` 值为 `2` 时不需要填写 |
| `name` | String | 否 | 默认语言下的文字内容 |
| `language_name` | Object | 否 | 各语言的翻译文字。key 是语言代码（如 `cn` 简体中文、`ja` 日文、`tw` 繁体中文、`it` 意大利文、`de` 德文、`fr` 法文），value 是对应语言的文字 |

请求体为 JSON 对象，参数分为 3 个部分的配置：**自定义专辑过滤**、**商品专辑页**、**专辑列表页**。

### 1. 自定义专辑过滤

### 2. 商品专辑页（所有商品）

> 对应前台 `/collections/all` 页面。

### 3. 专辑列表页

> 对应前台 `/collections` 页面。

### 多语言文字结构

配置中的标题、描述、SEO 等字段都是多语言结构：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | String | 默认语言下的文字内容 |
| `language_name` | Object | 各语言的翻译文字。key 是语言代码（如 `cn` 简体中文、`ja` 日文、`tw` 繁体中文、`it` 意大利文、`de` 德文、`fr` 法文），value 是对应语言的文字 |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 保存成功时返回空数组 `[]` |

## 注意
1. **推荐流程**：先通过 [商品专辑列表-获取配置](./get.md) 获取当前配置，在原有基础上修改，再调用本接口保存。
2. `collections_*` 系列字段属于「商品专辑页（所有商品）」模块；`collections_list_*` 系列字段属于「专辑列表页」模块，注意区分。
3. 自定义专辑过滤模块：`is_show_collection_list=1` 开启后，还需要在 [自定义专辑过滤-创建](./custom-filter-create.md) 中添加数据，前台才会显示过滤列表。
4. 专辑列表页模块：`collections_list_status=1` 开启后，还需要在 [专辑列表页-创建](./collections-create.md) 中添加专辑，前台才会显示。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodcollection/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collections_status": 1,
    "collections_list_status": 1,
    "is_show_collection_all": 1,
    "collections_title": {
        "name": "商品专辑标题-1",
        "language_name": {
            "cn": "商品专辑标题",
            "ja": "商品アルバムタイトル",
            "tw": "商品專輯標題",
            "it": "Titolo dell'album della merce",
            "de": "Titel des Produkt albums",
            "fr": "Titre de l'album de marchandises"
        }
    },
    "collections_body_html": {
        "name": "商品专辑描述-1",
        "language_name": {
            "cn": "商品专辑描述",
            "ja": "商品アルバムの説明",
            "tw": "商品專輯描述",
            "it": "Descrizione dell'album della merce",
            "de": "Produkt album beschreibung",
            "fr": "Description de l'album de marchandises"
        }
    },
    "collections_image": "/diy/15/image/2024/09/14/025f8a3e62b101a98ab832819d7b24ce.webp",
    "collections_meta_title": {
        "name": "Meta Title",
        "language_name": {
            "cn": "Meta标题",
            "ja": "メタタイトル",
            "tw": "Meta標題",
            "it": "Meta Titolo",
            "de": "Meta-Titel",
            "fr": "Meta Titre"
        }
    },
    "collections_meta_keywords": {
        "name": "Meta Keywords",
        "language_name": {
            "cn": "Meta关键字",
            "ja": "メタキーワード",
            "tw": "Meta關鍵字",
            "it": "Meta Parole Chiave",
            "de": "Meta Schlüssel wörter",
            "fr": "Meta Mots-clés"
        }
    },
    "collections_meta_description": {
        "name": "Meta Description",
        "language_name": {
            "cn": "Meta描述",
            "ja": "メタ説明",
            "tw": "Meta描述",
            "it": "Meta Descrizione",
            "de": "Meta-Beschreibung",
            "fr": "Description de la méta"
        }
    },
    "is_show_collection_list": 1,
    "show_collection_position": 1,
    "collections_list_title": {
        "name": "专辑列表页标题-1",
        "language_name": {
            "cn": "专辑列表页标题",
            "ja": "アルバムリストページのタイトル",
            "tw": "專輯列表頁標題",
            "it": "Titolo della pagina dell'elenco dell'album",
            "de": "Album liste Seite Titel",
            "fr": "Titre de la page Liste des albums"
        }
    },
    "collections_list_body_html": {
        "name": "专辑列表页描述-1",
        "language_name": {
            "cn": "专辑列表页描述",
            "ja": "アルバムリストページの説明",
            "tw": "專輯列表頁描述",
            "it": "Descrizione della pagina dell'elenco dell'album",
            "de": "Album liste Seite Beschreibung",
            "fr": "Liste des albums Description de la page"
        }
    },
    "collections_list_image": "/diy/15/image/2024/10/13/bfc000167a1d60794d22aa7b9cfdf776.jpg",
    "collections_list_meta_title": {
        "name": "Collections Meta Title",
        "language_name": {
            "cn": "集合Meta标题",
            "ja": "コレクションMeta Title",
            "tw": "集合Meta標題",
            "it": "Collezioni Meta Titolo",
            "de": "Sammlungen Meta Title",
            "fr": "Meta Title Collections"
        }
    },
    "collections_list_meta_keywords": {
        "name": "Collections Meta Keywords",
        "language_name": {
            "cn": "集合Meta关键字",
            "ja": "コレクションメタキーワード",
            "tw": "集合Meta關鍵字",
            "it": "Collezioni Meta Keywords",
            "de": "Sammlungen Meta Schlüssel wörter",
            "fr": "Collections Meta Mots-clés"
        }
    },
    "collections_list_meta_description": {
        "name": "Collections Meta Description",
        "language_name": {
            "cn": "集合元描述",
            "ja": "コレクションメタ説明",
            "tw": "集合元描述",
            "it": "Collezioni Meta Descrizione",
            "de": "Meta-Beschreibung Sammlungen",
            "fr": "Collections Meta Description"
        }
    }
}'
```

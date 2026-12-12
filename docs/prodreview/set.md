# 商品评论汇总-保存配置

> 路径：`POST /api/skill/addons-prodreview/set`
> 保存商品评论汇总插件的配置信息（状态、标题、描述、封面图、评论菜单显示、SEO 信息等）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 状态：1开启，2关闭 |
| `is_show_review_menu` | int | 是 | 评论菜单是否显示：1显示，2隐藏 |
| `title` | object | 是 | 商品评论页标题，支持多语言 |
| `description` | object | 是 | 商品评论页描述，支持多语言 |
| `meta_title` | object | 是 | Meta Title，支持多语言 |
| `meta_keywords` | object | 是 | Meta Keywords，支持多语言 |
| `meta_description` | object | 是 | Meta Description，支持多语言 |
| `image` | string | 是 | 商品评论页封面图 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title.name` | string | 是 | 标题默认语言内容 |
| `title.lang_params` | object | 否 | 多语言参数，key 为语言代码 |
| `title.color` | string | 是 | 标题文字颜色 |
| `description.name` | string | 是 | 描述默认语言内容 |
| `description.lang_params` | object | 否 | 多语言参数 |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `title` 对象支持 `color` 子字段（文字颜色）。
2. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `image` 封面图如果是相对路径（非 http 开头），可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL；如果想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md) 接口。
4. 评论菜单的配置通过 [商品评论汇总-评论菜单-保存](./save.md) 接口操作。
5. **使用流程**：建议先调用 [商品评论汇总-获取配置](./get.md) 获取当前配置，在此基础上修改后再调用本接口保存（按字段更新）。
6. **按字段保存说明**：`status`、`is_show_review_menu` 未提交时将被设置为默认值 2（关闭）；`title`、`description`、`image`、`meta_title`、`meta_keywords`、`meta_description` 未提交时保持原值。建议完整提交所有字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodreview/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "is_show_review_menu": 1,
  "title": {
    "name": "Style Gallery1",
    "lang_params": {
      "cn": "商品评论",
      "ja": "スタイルギャラリー",
      "tw": "樣式庫",
      "it": "Galleria di stile",
      "de": "Stil Galerie",
      "fr": "Galerie de style"
    },
    "color": "#ffffff"
  },
  "description": {
    "name": "Style Gallery2",
    "lang_params": {
      "cn": "商品评论",
      "ja": "スタイルギャラリー",
      "tw": "樣式庫",
      "it": "Galleria di stile",
      "de": "Stil Galerie",
      "fr": "Galerie de style"
    }
  },
  "meta_title": {
    "name": "Meta Title",
    "lang_params": {
      "cn": "元标题",
      "ja": "メタタイトル",
      "ko": "메타 제목"
    }
  },
  "meta_keywords": {
    "name": "Meta Keywords",
    "lang_params": []
  },
  "meta_description": {
    "name": "Meta Description",
    "lang_params": []
  },
  "image": "/diy/15/image/2026/02/25/795dc0de7b84bf5953aed6274a4c11de.jpg"
}'
```

## 补充说明（实测/建议）
1. **使用流程**：建议先调用 [商品评论汇总-获取配置](./get.md) 获取当前配置，在此基础上修改后再调用本接口保存（按字段更新）。
2. **按字段保存说明**：`status`、`is_show_review_menu` 未提交时将被设置为默认值 2（关闭）；`title`、`description`、`image`、`meta_title`、`meta_keywords`、`meta_description` 未提交时保持原值。建议完整提交所有字段。
3. **按字段更新（实测确认）**：status/is_show_review_menu 缺省时置默认 2；title/description/image/meta_* 缺省保留原值。
4. 建议先 [get](./get.md) 完整提交所有字段。
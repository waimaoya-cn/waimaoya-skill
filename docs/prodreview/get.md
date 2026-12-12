# 商品评论汇总-获取配置

> 路径：`GET /api/skill/addons-prodreview/get`
> 获取商品评论汇总插件的配置信息（状态、标题、描述、封面图、评论菜单显示、SEO 信息等）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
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
    "image": "/diy/15/image/2026/02/25/795dc0de7b84bf5953aed6274a4c11de.jpg",
    "is_show_review_menu": 1,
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
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.title` | object | 商品评论页标题，多语言字段 |
| `data.title.name` | string | 标题默认语言内容 |
| `data.title.lang_params` | object | 多语言参数，key 为语言代码（如 cn、ja、tw、it、de、fr） |
| `data.title.color` | string | 标题文字颜色 |
| `data.description` | object | 商品评论页描述，多语言字段 |
| `data.description.name` | string | 描述默认语言内容 |
| `data.description.lang_params` | object | 多语言参数 |
| `data.image` | string | 商品评论页封面图（相对路径或完整 URL） |
| `data.is_show_review_menu` | int | 评论菜单是否显示：1显示，2隐藏 |
| `data.meta_title` | object | Meta Title，多语言字段 |
| `data.meta_title.name` | string | Meta Title 默认语言内容 |
| `data.meta_title.lang_params` | object | Meta Title 多语言参数 |
| `data.meta_keywords` | object | Meta Keywords，多语言字段 |
| `data.meta_keywords.name` | string | Meta Keywords 默认语言内容 |
| `data.meta_keywords.lang_params` | object | Meta Keywords 多语言参数 |
| `data.meta_description` | object | Meta Description，多语言字段 |
| `data.meta_description.name` | string | Meta Description 默认语言内容 |
| `data.meta_description.lang_params` | object | Meta Description 多语言参数 |
| `message` | string | 提示信息 |

## 注意
1. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. 封面图 `image` 如果是相对路径（非 http 开头），可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
3. 保存配置使用 [商品评论汇总-保存配置](./set.md) 接口。
4. 未配置时返回默认值：`status` 为 2（关闭），`title`、`description`、`image`、`meta_title`、`meta_keywords`、`meta_description` 为空。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodreview/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

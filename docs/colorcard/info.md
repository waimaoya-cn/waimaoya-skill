# 商品属性色卡-详情

> 路径：`GET /api/skill/addons-colorcard/info`
> 获取某个商品属性色卡的详细信息，需要传入色卡 ID

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 色卡 ID，从 [商品属性色卡-列表](./list.md) 获取 |
`link_url` 为链接选择器对象：

| `url_type` | int | 是 | 链接类型 code。取值详见下表 |
| `url_value` | String | 是 | 链接值 |
| `object_id` | int | 否 | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | String | 否 | 对应实体的标题 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 12,
        "shop_id": 15,
        "attr_name": [
            "Dress Attr Color"
        ],
        "items": {
            "Dark Green": {
                "color": "#1E3630",
                "image": "/common/15/image/2024/09/01/b0b8ffbf1ca3b91ea53ae13ff8e8f1eb.png",
                "link_url": {
                    "url_type": 1,
                    "url_value": "/",
                    "object_id": "",
                    "object_title": ""
                },
                "link_text": {
                    "name": "View other dark greens",
                    "lang_params": {
                        "cn": "查看其他深绿色",
                        "ja": "他のダークグリーンを見る",
                        "tw": "查看其他深綠色",
                        "it": "Visualizza altri verdi scuri",
                        "de": "Sehen Sie sich andere dunkle Grüns an",
                        "fr": "Voir d'autres verts foncés"
                    }
                },
                "link_open_type": 1
            },
            "Burgundy": {
                "color": "#562836",
                "image": "/common/15/image/2024/09/01/470fa8f7fc61a16bc97cfac97e287f0d.png",
                "link_url": {
                    "url_type": "",
                    "url_value": "",
                    "object_id": "",
                    "object_title": ""
                },
                "link_text": {
                    "name": "",
                    "lang_params": []
                },
                "link_open_type": 1
            },
            "Yellow": {
                "color": "#DBC36B",
                "image": "",
                "link_url": {
                    "url_type": "",
                    "url_value": "",
                    "object_id": "",
                    "object_title": ""
                },
                "link_text": {
                    "name": "",
                    "lang_params": []
                },
                "link_open_type": 1
            }
        },
        "created_at": "2024-09-01 19:52:28",
        "updated_at": "2024-09-10 07:00:45"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 色卡 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.attr_name` | Array | 属性名称数组，用来匹配规格属性的名称 |
| `data.items` | Object | 各个规格属性值对应的色卡，key 为规格属性值 |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 更新时间 |
`items` 是对象格式，**每一个子项就是一个规格属性值对应的色卡**，对象的 key 就是用来对应商品规格属性值（例如 `"Dark Green"` 用来匹配商品中规格属性值为 "Dark Green" 的规格子项）。每个子项结构：

| `color` | String | 色卡颜色（十六进制色值，如 `#1E3630`）。如果设置了图片，浏览器加载图片的过程中，会先显示该颜色，图片加载成功后替换显示图片 |
| `image` | String | 色卡图片。如果不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回值 `api_base_url` 拼接得到图片的完整 url |
| `link_url` | Object | 链接选择器，详细说明见下方「链接选择器字段说明」 |
| `link_text` | Object | 属性值说明（支持多语言）。设置后，当用户选择该子项，底部将显示一个文字链接 |
| `link_open_type` | int | 链接打开类型：`1` 当前页面打开，`2` 浏览器新 tab 打开 |

## 附加表格（枚举/配置）

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义 URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页 | `/collections` | 专辑列表入口 |

> 完整链接类型信息可通过 [菜单-Url选择器](../menu/url-select.md) 获取。

## 注意
1. `id` 为必传参数，从 [商品属性色卡-列表](./list.md) 获取。
2. 详情返回的 `data` 结构，与 [商品属性色卡-更新](./update.md) 的请求体结构一致，可在此基础上修改后提交更新。
3. 查询不存在的 `id` 时，接口返回 `code=200` 且 `data=[]`（空数组，不视为错误）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-colorcard/info?id=12' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# 商品属性色卡-更新

> 路径：`POST /api/skill/addons-colorcard/update`
> 修改一个已存在的商品属性色卡，更新时要传入 `id` 指定要改哪个色卡，其他参数与创建接口一致

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 色卡 ID，从 [商品属性色卡-列表](./list.md) 获取（传数字或数字字符串均可） |
| `attr_name` | Array | 是 | 属性名称数组，用来匹配规格属性的名称，譬如：my color、colors、color，可以将多个规格属性对应当前色卡属性 |
| `items` | Object | 是 | 各个规格属性值对应的色卡，对象格式，每一个子项就是一个规格属性值对应的色卡，对象的 key 就是用来对应商品规格属性值 |
`items` 的 key 就是用来对应商品规格属性值，譬如：`"Dark Green"`，就是用来匹配商品的规格属性值为 "Dark Green" 的规格子项。每个子项结构：

| `color` | String | 否 | 色卡颜色（十六进制色值，如 `#1E3630`）。如果设置了图片，浏览器加载图片的过程中，会先显示该颜色，图片加载成功后替换显示图片 |
| `image` | String | 否 | 色卡图片。通过 [图片-上传图片](../base-images/upload.md) 上传得到图片 path，或直接填写 http 开头的网络图片地址。如果不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回值 `api_base_url` 拼接得到图片的完整 url |
| `link_url` | Object | 否 | 链接选择器，详细说明见下方「链接选择器字段说明」 |
| `link_text` | Object | 否 | 属性值说明（支持多语言）。设置后，当用户选择该子项，底部将显示一个文字链接 |
| `link_open_type` | int | 否 | 链接打开类型：`1` 当前页面打开，`2` 浏览器新 tab 打开 |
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
                        "ja": "他のダークグリーンを見る"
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
| `data.id` | int | 更新后的色卡 ID |
| `data` | Object | 更新成功后返回的完整色卡数据（含 `shop_id`、`attr_name`、`items`、`created_at`、`updated_at`） |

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
1. **更新必须传 `id`**：从 [商品属性色卡-列表](./list.md) 获取。
2. `attr_name` 是属性名称数组，用来匹配规格属性的名称（如 my color、colors、color），可以将多个规格属性对应当前色卡属性。
3. `items` 的 key 就是用来对应商品规格属性值，例如 `"Dark Green"` 用来匹配商品中规格属性值为 "Dark Green" 的规格子项。
4. 色卡图片 `image` 通过 [图片-上传图片](../base-images/upload.md) 上传得到图片 path，或直接填写 http 开头的网络图片地址；如果不是 http 开头，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接成完整 url 才能访问。
5. 更新不存在的 `id` 时，接口返回 `code=107101002`（model is not exist）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-colorcard/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 12,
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
                    "ja": "他のダークグリーンを見る"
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
    }
}'
```

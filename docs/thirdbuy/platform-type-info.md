# 电商平台导流-平台类型-详细

> 路径：`GET /api/skill/addons-thirdbuy/get-platform-type-info`
> 获取自定义平台类型的详情（平台简码、名称、logo 等）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 自定义平台类型 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "info": {
      "id": 15,
      "shop_id": 15,
      "code": "kakobuy",
      "name": "Kakobuy",
      "logo": "/custom_24/15/image/2025/08/19/c346190bc414da6623acb58a318bd247.png",
      "created_at": "2025-08-19 17:29:10",
      "updated_at": "2025-08-19 18:15:13"
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 平台类型数据 |
| `data.info` | object | 平台类型详情 |
| `data.info.id` | int | 自定义平台类型 ID |
| `data.info.shop_id` | int | 店铺 ID |
| `data.info.code` | string | 平台简码 |
| `data.info.name` | string | 平台名称 |
| `data.info.logo` | string | 平台 logo 图片路径 |
| `data.info.created_at` | string | 创建时间 |
| `data.info.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为自定义平台类型 ID，可通过 [电商平台导流-平台类型-列表](./platform-type-list.md) 获取。
2. logo 图片路径如果不是 http 开头，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
3. 系统平台没有该接口对应的 ID，该接口仅用于自定义平台。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get-platform-type-info?id=15' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

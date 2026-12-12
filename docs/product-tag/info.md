# WaiMaoYa-商品Tag-详情

> 路径：`GET /api/skill/product-tag/info`
> 根据 Tag ID 获取单个商品 Tag 的详细信息

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 商品 Tag ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 221,
        "shop_id": 15,
        "title": "bikini",
        "first_letter": "b",
        "created_at": "2026-06-16 20:00:56",
        "updated_at": "2026-06-16 20:00:56"
    },
    "message": "success"
}
```

### 错误响应

```json
{
    "code": 100705001,
    "message": "error message"
}
```

`code` 不为 `200` 表示调用失败，具体错误码以实际返回为准。

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | Tag ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | Tag 名称 |
| `data.first_letter` | string | Tag 首字母 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `id` 为必填参数，可通过 [商品Tag-列表](./list.md) 获取。
2. 更新时仅需 `id` 和新的 `title`，可通过 [商品Tag-列表](./list.md) 或本接口确认 `id` 后调用 [商品Tag-更新](./update.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product-tag/info?id=221' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

## 补充说明（实测/建议）
1. > ⚠️ 对**不存在的 ID** 返回 `code:200, data:null`（而非错误码）：调用后必须检查 `data` 是否为 null，不要只看 code。
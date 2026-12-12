# WaiMaoYa-商品Tag-更新

> 路径：`POST /api/skill/product-tag/update`
> 更新商品 Tag 名称，Tag 首字母由系统根据新名称自动重新生成

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 商品 Tag ID，可通过 [商品Tag-列表](./list.md) 获取 |
| `title` | string | 是 | 新的 Tag 名称，更新后系统自动重新生成 `first_letter`（首字母） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "title": "aaaaaaaaaaaaaaaabc",
        "first_letter": "a",
        "shop_id": 15,
        "created_at": "2026-07-31 18:25:30",
        "updated_at": "2026-07-31 18:25:30",
        "id": 223
    },
    "message": "success"
}
```

### 错误响应

```json
{
    "code": 100705002,
    "message": "error message"
}
```

`code` 不为 `200` 表示调用失败，具体错误码以实际返回为准。

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 更新后 Tag 的 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | Tag 名称 |
| `data.first_letter` | string | Tag 首字母（系统根据 title 自动重新生成） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `id` 和 `title` 均为必填参数。
2. 更新只需要传 `id` 和新的 `title`，`first_letter` 无需传入，由系统根据新名称自动重新生成。
3. 建议先通过 [商品Tag-详情](./info.md) 获取 Tag 原始数据，确认 `id` 后再更新。
4. 新的 Tag 名称会统一转为小写保存；与店铺内其他 Tag 重名时更新失败，请先通过 [商品Tag-列表](./list.md) 确认名称未被占用。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-tag/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "title": "aaaaaaaaaaaaaaaabc",
    "id": 223
}'
```

# WaiMaoYa-商品Tag-创建

> 路径：`POST /api/skill/product-tag/create`
> 创建商品 Tag，Tag 首字母由系统根据名称自动生成

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | string | 是 | Tag 名称，创建后系统自动生成 `first_letter`（首字母） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "title": "aaaaaaaaaaaaaaaab",
        "first_letter": "a",
        "shop_id": 15,
        "created_at": "2026-07-31 18:25:03",
        "updated_at": "2026-07-31 18:25:03",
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
| `data.id` | int | 新创建 Tag 的 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | Tag 名称 |
| `data.first_letter` | string | Tag 首字母（系统根据 title 自动生成） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `title` 为必填参数。
2. `first_letter` 无需传入，由系统根据 Tag 名称自动提取：英文字母开头取小写首字母，中文、数字、符号等开头固定为 `#`。
3. 创建成功后返回的 `id` 可用于商品创建/更新时的 `tags` 数组（作为 `tags[].id`），或用于后续更新、删除操作。
4. Tag 名称会统一转为小写保存；同一店铺内 Tag 名称不可重复，重复创建返回错误。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-tag/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "title": "aaaaaaaaaaaaaaaab"
}'
```

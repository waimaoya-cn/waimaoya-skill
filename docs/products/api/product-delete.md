# Product Delete API 文档

> 路径：`POST /api/skill/product/delete`
> 此接口用于**批量删除**商品

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 产品 ID 数组，支持批量删除 |

## 返回示例

```json
{
    "code": 200,
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |

## 注意
1. `ids` 为必填，支持一次传入多个产品 ID 批量删除
2. 删除操作不可逆，请谨慎使用

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [4929, 4928]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ **删除操作不可逆，请谨慎使用。**
2. 删除不可逆——建议删除前先用 [列表 API](./product-list.md) 确认目标商品
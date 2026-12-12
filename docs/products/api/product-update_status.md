# Product Update Status API 文档

> 路径：`POST /api/skill/product/update-status`
> 此接口用于**批量更新**商品的上架/下架状态

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 产品 ID 数组，支持批量操作 |
| `status` | int | 是 | 商品状态。`1` 上架，`2` 下架 |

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
1. `ids` 支持传入多个产品 ID，一次请求批量更新
2. `status` 只能为 `1`（上架）或 `2`（下架）
3. 两个参数均为必填

## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/product/update-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [4932, 4931],
    "status": 1
}'
```

### 批量下架示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product/update-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [4932, 4931, 4930],
    "status": 2
}'
```

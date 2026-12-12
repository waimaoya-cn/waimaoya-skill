# 优惠券-删除

> 路径：`POST /api/skill/coupon/delete`
> 此接口用于删除指定优惠券，支持批量删除。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要删除的优惠券 ID 数组，支持批量删除 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据（成功时为空数组） |

## 注意
1. `ids` 为数组，支持一次删除多个优惠券
2. 删除操作不可逆，请谨慎操作

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/coupon/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [68]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 删除操作不可逆，请谨慎操作。
2. ⚠️ 删除不可逆。
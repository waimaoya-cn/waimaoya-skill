# 顾客-删除

> 路径：`POST /api/skill/customer/delete-customer`
> 此接口用于批量删除客户

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要删除的客户 ID 数组 |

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
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. `ids` 为必填，支持批量删除，传入多个 ID 一次删除多个客户
2. 删除操作不可恢复，请谨慎操作
3. 删除不存在的客户 ID 不会报错

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/customer/delete-customer' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [574]
}'
```

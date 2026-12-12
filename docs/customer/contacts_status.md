# 顾客-更改留言状态

> 路径：`POST /api/skill/customer/change-contacts-status`
> 此接口用于修改指定留言的处理状态

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 留言 ID |
| `status` | int | 是 | 处理状态。`1` = 已处理（已读），`2` = 未处理（未读） |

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
1. `id` 和 `status` 均为必填
2. `status` 仅支持 `1`（已处理）和 `2`（未处理）

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/customer/change-contacts-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 71,
    "status": 1
}'
```

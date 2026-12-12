# 订单-标签-添加

> 路径：`POST /api/skill/order/add-order-tag`
> 此接口用于为指定订单添加标签。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_id` | int | 是 | 订单 ID |
| `tag` | string | 是 | 标签内容 |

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
1. 标签添加后可在 [订单-详细](./info.md) 的 `tags` 字段中查看
2. 多次调用可添加多个标签

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/add-order-tag' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_id": 6420,
    "tag": "dddd"
}'
```

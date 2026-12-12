# 优惠券-关闭

> 路径：`POST /api/skill/coupon/disable`
> 此接口用于提前结束（禁用）指定优惠券，支持批量操作。执行后优惠券的 `ends_at` 将被设置为当前时间，活动状态变为已结束。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要提前结束的优惠券 ID 数组，支持批量操作 |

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

## 操作效果

1. 优惠券 `ends_at` 设置为当前时间
2. 优惠券活动状态 `activity_status` 变为 `3`（已结束）
3. 用户将无法再使用该优惠券

## 恢复使用

已关闭的优惠券如需恢复，可通过[优惠券-更新](./update.md)  将 `ends_at` 修改为大于当前时间的值，活动状态 `activity_status` 将变为 `2`（进行中）。

## 注意
1. `ids` 为数组，支持一次提前结束多个优惠券
2. 仅对进行中（`activity_status = 2`）的优惠券有效

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/coupon/disable' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [68]
}'
```

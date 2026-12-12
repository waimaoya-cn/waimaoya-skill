# 优惠券-生成优惠券码字符串

> 路径：`GET /api/skill/coupon/generate-coupon-code`
> 此接口用于自动生成一个随机的优惠券码，创建优惠券时可直接使用生成的码作为 `code` 字段值。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "coupon_code": "XEVHEUR0"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.coupon_code` | string | 生成的随机优惠券码 |

## 使用方式

在调用[优惠券-创建](./create.md)  时，可将本接口返回的 `coupon_code` 作为 `code` 参数传入。

## 注意
1. 每次调用生成一个唯一的随机码
2. 生成后可直接用于创建优惠券，无需手动编造券码

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/coupon/generate-coupon-code' \
--header 'skill-access-token: {your-skill-access-token}'
```

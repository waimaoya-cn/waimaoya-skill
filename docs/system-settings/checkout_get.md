# 系统-交易设置-获取

> 路径：`GET /api/skill/system-setting/order-get`
> 此接口用于获取订单相关配置

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "login_account": 1,
        "deduct_stock": 1,
        "product_status_check": 1,
        "checkout_page_type": 1,
        "coupon_show_type": 1,
        "pending_order_cancel_datetime": 3600,
        "customer_can_cancel_order": 1,
        "contact_type": 2,
        "name_type": 2,
        "name_require_type": 1,
        "address_company": 3,
        "address_street_2": 2,
        "address_zip": 2
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 订单配置数据 |
| `login_account` | int | 登录要求。`1` = 会员与非会员均可购买，`2` = 只支持会员购买 |
| `deduct_stock` | int | 扣减库存。`1` = 发起结账时扣减，`2` = 成功下单时扣减 |
| `product_status_check` | int | 商品状态检验。`1` = 不校验，`2` = 强校验 |
| `checkout_page_type` | int | 结账页形式（仅对 Vue 模版有效）。`1` = 快速结账页，`2` = 标准结账页 |
| `coupon_show_type` | int | 优惠码显示位置（仅对 Vue 模版有效）。`1` = 正常显示，`2` = 仅在支付页显示，`3` = 支付页不显示，`4` = 所有结账页不显示 |
| `pending_order_cancel_datetime` | int | 待付款订单取消时间，单位：秒。`0` = 不限时长 |
| `customer_can_cancel_order` | int | 是否允许顾客取消订单。`1` = 允许，`2` = 不允许 |
| `contact_type` | int | 联系方式类型。`1` = 仅邮箱，`2` = 仅手机号，`3` = 手机号或邮箱，`4` = 邮箱必填手机选填，`5` = 均必填，`6` = 邮箱选填手机必填 |
| `name_type` | int | 姓名类型。`1` = 姓名一起填，`2` = 姓名分开填 |
| `name_require_type` | int | 姓名要求。`1` = 姓必填，`2` = 姓名都必填 |
| `address_company` | int | 公司字段。`1` = 必填，`2` = 选填，`3` = 隐藏 |
| `address_street_2` | int | 第二行地址字段。`1` = 必填，`2` = 选填，`3` = 隐藏 |
| `address_zip` | int | 邮编字段。`1` = 必填，`2` = 选填，`3` = 隐藏 |

## 注意
1. GET 请求，无需传参
2. 与 [系统-交易设置-保存](./checkout_set.md) 配套使用，**保存前建议先通过此接口获取当前配置**，在此基础上修改后再调用 set 接口保存

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/order-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

# 顾客-详细

> 路径：`GET /api/skill/customer/get-customer-info`
> 此接口用于获取指定客户的详细信息

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 客户 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 558,
        "email": "customer@example.com",
        "first_name": "张",
        "last_name": "三",
        "status": 1,
        "created_at": "2026-04-30 16:42:24",
        "updated_at": "2026-05-05 12:21:35",
        "note": "",
        "phone": "+358 13133333333",
        "shop_id": 15,
        "accepts_marketing": 2,
        "register_type": 1,
        "order_count": 0,
        "order_amount": "0.00",
        "first_ordered_at": 0,
        "order_product_count": 0,
        "customervip_id": 0,
        "fist_loading_url": "https://your-domain.com/",
        "verified_email": 2,
        "payafteruse": {
            "id": 5,
            "customer_id": 558,
            "status": 1,
            "level": 3
        },
        "phone_prefix": ""
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 客户详情 |
| `id` | int | 客户 ID |
| `shop_id` | int | 店铺 ID |
| `email` | string | 客户邮箱 |
| `register_type` | int | 注册方式。`1` = 邮箱注册，`2` = 手机号注册 |
| `first_name` | string | 名 |
| `last_name` | string | 姓 |
| `status` | int | 客户状态。`1` = 激活状态，`2` = 注册待激活，`3` = 订阅待激活，`4` = 下单创建待激活，`5` = 后台创建待激活，`6` = 下载文件待激活状态 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `phone` | string | 手机号（客户最后一次下单的手机号） |
| `phone_prefix` | string | 手机号前缀 |
| `accepts_marketing` | int | 邮件订阅状态。`1` = 接受营销邮件，`2` = 拒绝营销邮件 |
| `order_count` | int | 订单数（购买次数，由脚本每小时计算） |
| `order_amount` | string | 累计下单金额（由脚本每小时计算） |
| `first_ordered_at` | int | 首次下单时间（时间戳）。`0` 表示还未下过单 |
| `order_product_count` | int | 下单商品个数 |
| `customervip_id` | int | 会员等级 ID。`0` 表示无会员等级 |
| `note` | string | 客户备注 |
| `fist_loading_url` | string | 用户首次落地页 URL |
| `verified_email` | int | 是否已验证邮箱。`1` = 已验证，`2` = 未验证 |
| `payafteruse` | Object | 先用后付信息 |
| `id` | int | 先用后付记录 ID |
| `customer_id` | int | 客户 ID |
| `status` | int | 先用后付状态。`1` = 先用后付客户 |
| `level` | int | 先用后付额度等级 |

## 注意
1. `id` 为必填参数
2. 返回的客户字段比列表接口更多，包含 `accepts_marketing`、`fist_loading_url`、`verified_email`、`first_ordered_at`、`order_product_count`、`payafteruse` 等列表接口不返回的字段

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/customer/get-customer-info?id=558' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

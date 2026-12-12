# 店铺-B2C-经营概览

> 路径：`GET /api/skill/overview/b2c-shop`
> 此接口用于获取 B2C 店铺的数据概览，包含商品、顾客、订单等核心统计数据和店铺基本信息。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "product_count": 475,
        "customer_count": 490,
        "order_count": {
            "fulfill_order_count": 1672,
            "pending_order_count": 2003,
            "fulfilled_order_count": 40
        },
        "b2c_inquire_count": 73,
        "shop_name": " fec测试店铺-frist",
        "shop_type": 10,
        "shop_status": 1,
        "shop_manager_status": 1,
        "shop_product_max_count": 0,
        "shop_info": {
            "package_name": "my package\r\n",
            "package_id": 5,
            "pay_type": 1,
            "product_max_count": 0,
            "is_not_expire": 1,
            "expired_at": 0,
            "manager_status": 1
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 店铺概览数据 |
| `product_count` | int | 店铺商品总个数 |
| `customer_count` | int | 店铺顾客总个数 |
| `order_count.fulfill_order_count` | int | 待发货订单个数 |
| `order_count.pending_order_count` | int | 未支付订单总个数 |
| `order_count.fulfilled_order_count` | int | 已发货订单个数 |
| `b2c_inquire_count` | int | 询盘总个数。未启用询盘插件时返回空字符串 |
| `shop_name` | string | 店铺名称 |
| `shop_type` | int | 店铺类型。`10` = B2C 独立站，`20` = B2B 店铺 |
| `shop_status` | int | 店铺状态。`1` = 开启，`2` = 关闭。关闭后商城前台和商家端后台均无法访问 |
| `shop_manager_status` | int | 商家端后台设置的店铺管理状态。`1` = 开启，`2` = 关闭。关闭后前台商城无法访问，但商家端后台可访问 |
| `shop_product_max_count` | int | 最大可创建商品数。`0` = 无限制 |
| `shop_info` | object | 店铺套餐及付费信息 |
| `package_name` | string | 店铺套餐名称 |
| `package_id` | int | 套餐 ID |
| `pay_type` | int | 店铺支付类型。`1` = 正常店铺，`2` = 体验店铺 |
| `product_max_count` | int | 套餐限制的最大商品数。`0` = 无限制 |
| `is_not_expire` | int | 是否永不过期。`1` = 永不过期，`2` = 按 `expired_at` 决定过期 |
| `expired_at` | int | 过期时间。`0` 表示不过期或永不过期 |
| `manager_status` | int | 套餐管理状态。`1` = 开启 |

## 注意
1. 在调用前，先通过 [获取店铺基本信息](../shop-info/init.md) 确认店铺类型，仅 B2C 店铺可调用本接口；B2B 店铺调用时返回错误码 `100404012`（shop type error）。
2. `shop_status` 关闭后商家端后台也无法访问（彻底关闭）。
3. `shop_manager_status` 关闭后仅前台不可访问，商家端仍可登录管理（类似"打烊"）。
4. `shop_type = 10` 为 B2C 店铺，`20` 为 B2B 店铺。
5. `shop_product_max_count` 是套餐内商品上限与店铺实际设置的综合结果。
6. `b2c_inquire_count` 在未启用询盘插件时返回空字符串。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/overview/b2c-shop' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 仅 B2C 店铺（`shop_type=10`）可用。调用前需确认店铺类型。
2. ⚠️ 错误码 `100404012`（shop type error）：B2C 店铺调用 B2B 概览（或反之）时返回；先确认店铺类型再调用对应接口。
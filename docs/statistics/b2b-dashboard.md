# 店铺-B2B-经营概览

> 路径：`GET /api/skill/overview/b2b-shop`
> 此接口用于获取 B2B 店铺的数据概览，包含商品、顾客、询盘等核心统计数据和店铺基本信息。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "product_count": 133,
        "customer_count": 1,
        "inquire_count": 22,
        "shop_name": "新架构B2B",
        "shop_type": 20,
        "shop_status": 1,
        "shop_manager_status": 1,
        "shop_product_max_count": 0,
        "shop_info": {
            "package_name": "",
            "package_id": 17,
            "pay_type": 1,
            "product_max_count": 0,
            "is_not_expire": 1,
            "expired_at": 1777339079,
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
| `inquire_count` | int | 询盘总个数 |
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
1. 在调用前，先通过 [获取店铺基本信息](../shop-info/init.md) 确认店铺类型，仅 B2B 店铺可调用本接口；B2C 店铺调用时返回错误码 `100404012`（shop type error）。
2. 与 [店铺-B2C-经营概览](./b2c-dashboard.md) 不同，B2B 店铺无订单统计，用 `inquire_count`（询盘数）替代。
3. `shop_status` 关闭后商家端后台也无法访问（彻底关闭）。
4. `shop_manager_status` 关闭后仅前台不可访问，商家端仍可登录管理（类似"打烊"）。
5. `shop_type = 20` 为 B2B 店铺。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/overview/b2b-shop' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 仅 B2B 店铺（`shop_type=20`）可用。调用前需确认店铺类型。
2. ⚠️ 错误码 `100404012`（shop type error）：B2B 店铺调用 B2C 概览（或反之）时返回；先确认店铺类型再调用对应接口。
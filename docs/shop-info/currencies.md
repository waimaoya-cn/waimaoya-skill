# 店铺支持的多货币信息

> 路径：`POST /api/skill/base/get-shop-currencys`
> 此接口用于**获取店铺支持的货币信息**，包括默认货币和已开启的货币列表

## 请求参数

无需传递请求参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_base_currency_code": "EUR",
        "shop_currency_list": [
            {
                "code": "EUR",
                "title": "欧元(EUR)",
                "name": "Euro (EUR)",
                "symbol": "€",
                "flag": "/system/currencys/eur.png",
                "currency_symbol_pos": "left"
            },
            {
                "code": "USD",
                "title": "美元(USD)",
                "name": "United States Dollars (USD)",
                "symbol": "$",
                "flag": "/system/currencys/usd.png",
                "currency_symbol_pos": "left"
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `shop_base_currency_code` | string | 店铺的默认货币代码 |
| `shop_currency_list` | array | 店铺支持的货币列表 |
| `code` | string | 货币代码（如 `EUR`、`USD`、`CNY`） |
| `title` | string | 货币中文标题 |
| `name` | string | 货币英文名称 |
| `symbol` | string | 货币符号（如 `€`、`$`、`¥`） |
| `flag` | string | 货币国旗图标路径 |
| `currency_symbol_pos` | string | 货币符号位置。`left` 符号在左侧，`right` 符号在右侧 |

## 注意
1. 无需传递任何请求参数
2. 返回的货币列表为后台已开启的货币，非系统支持的全部货币
3. `shop_base_currency_code` 为店铺基准货币，其他货币汇率基于此换算
4. 未启用 currency（货币）插件时，`shop_currency_list` 返回空数组

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base/get-shop-currencys' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

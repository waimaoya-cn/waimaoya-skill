# 多货币-所有货币列表

> 路径：`GET /api/skill/addons-currency/get-all-currencys`
> 获取系统支持的全部货币列表（约 130+ 种），用于添加新货币时供用户选择。与店铺已配置货币列表不同，此为全量货币池。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "base_currencys": [
            {
                "code": "USD",
                "title": "美元(USD)",
                "name": "United States Dollars (USD)",
                "symbol": "$",
                "flag": "/system/currencys/usd.png",
                "currency_symbol_pos": "left"
            },
            {
                "code": "EUR",
                "title": "欧元(EUR)",
                "name": "Euro (EUR)",
                "symbol": "€",
                "flag": "/system/currencys/eur.png",
                "currency_symbol_pos": "left"
            }
        ],
        "shop_base_currency_code": "EUR"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.base_currencys` | array | 系统支持的全部货币列表（约 130+ 种） |
| `data.base_currencys[].code` | string | 货币代码，如 `USD`、`EUR`、`CNY` |
| `data.base_currencys[].title` | string | 货币中文标题 |
| `data.base_currencys[].name` | string | 货币英文名称 |
| `data.base_currencys[].symbol` | string | 货币符号，如 `$`、`€`、`¥` |
| `data.base_currencys[].flag` | string | 货币图标路径 |
| `data.base_currencys[].currency_symbol_pos` | string | 货币符号位置：`left` 显示在金额左边，`right` 显示在右边 |
| `data.shop_base_currency_code` | string | 店铺当前的基础货币代码 |

## 注意
1. 此接口返回系统全部可用货币池，与 [多货币-获取配置](./get.md)（仅返回店铺已配置的货币）不同
2. 添加新货币时，从此列表中选择货币，然后配置汇率等参数

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-currency/get-all-currencys' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

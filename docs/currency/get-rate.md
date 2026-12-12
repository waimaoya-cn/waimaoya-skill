# 多货币-获取实时货币汇率

> 路径：`POST /api/skill/addons-currency/init-currency-rate`
> 根据传入的货币代码列表，获取最新的实时汇率数据。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `currency_codes` | array | 是 | 需要查询汇率的货币代码列表，如 `["EUR","USD","CNY"]` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "EUR": 1,
        "USD": 1.14370748,
        "CNY": 7.7696632,
        "HKD": 8.97021948,
        "IDR": 20572.7020834,
        "JPY": 185.13550477,
        "RUB": 88.202633,
        "KRW": 1741.59657871,
        "TWD": 36.69068614,
        "VND": 30081.49944696
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.<currency_code>` | number | 对应货币的实时汇率（可能为小数），基础货币的汇率为 `1` |

## 注意
1. 汇率数据为实时获取，结果以店铺基础货币为基准（基础货币汇率为 1）
2. 使用前请确保 [多货币-获取配置](./get.md) 中已配置对应货币
3. 汇率可能受市场波动影响，建议定期刷新

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-currency/init-currency-rate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"currency_codes":["EUR","USD","CNY","HKD","IDR","JPY","RUB","KRW","TWD","VND"]}'
```

## 补充说明（实测/建议）
1. 汇率可能受市场波动影响，建议定期刷新
2. > ⚠️ 此接口使用 POST 方法（需传入货币代码列表）。
3. > 示例基于店铺基础货币 USD：基础货币汇率为 `1`，其余为相对基础货币的实时汇率（实测确认）。基础货币由 `get-currency` 返回的 `shop_base_currency_code` 决定。
4. > ⚠️ **第三方 API 依赖**：汇率数据来自第三方服务，`code` 不为 `200` 时表示获取失败。遇到失败不要静默跳过，**必须告知用户**："汇率更新失败（第三方汇率服务暂时不可用），基础货币已设置成功，汇率可稍后重试。当前货币配置中的原有汇率不受影响。"
# 多货币-获取配置

> 路径：`GET /api/skill/addons-currency/get-currency`
> 获取店铺已配置的货币列表及货币设置。与全部可用货币接口不同，此接口仅返回店铺已配置的货币。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 65,
                "shop_id": 15,
                "name": "Euro (EUR)",
                "title": "欧元(EUR)",
                "code": "EUR",
                "symbol": "€",
                "rate": "1.0000000000",
                "position": 1,
                "rate_updated_at": "1970-01-01 08:00:11",
                "flag": "/system/currencys/eur.png",
                "currency_symbol_pos": "left",
                "created_at": "2023-09-15 14:37:28",
                "updated_at": "2026-06-24 23:14:45"
            },
            {
                "id": 1,
                "code": "USD",
                "symbol": "$",
                "rate": "1.0000000000",
                "position": 1,
                "flag": "/system/currencys/usd.png",
                "currency_symbol_pos": "left"
            }
        ],
        "shop_base_currency_code": "EUR",
        "enable": 1,
        "front_show_position": 3
    },
    "message": "success"
}
```

## 返回字段

### 顶层

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 货币列表 |
| `data.shop_base_currency_code` | string | 店铺基础货币代码，如 `EUR`、`USD` |
| `data.enable` | int | 货币切换开关：`1` 开启，`2` 关闭 |
| `data.front_show_position` | int | 货币切换下拉条显示位置：`1` 页面顶部，`2` 页面底部，`3` 顶部和底部 |

### 货币项（`data.list[]`）

SaaS 在 `data` 中额外返回 `currency_max`（integer，额度，含默认货币）、`currency_used`（integer，配置与默认合并去重后的数量）。私有部署不返回这两项。详见[额度规则](./saas-limits.md)。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 货币记录 ID |
| `shop_id` | int | 店铺 ID |
| `name` | string | 货币名称 |
| `title` | string | 货币中文标题 |
| `code` | string | 货币代码，如 `USD`、`EUR`、`CNY` |
| `symbol` | string | 货币符号，如 `$`、`€`、`¥` |
| `rate` | string | 汇率（相对于基础货币） |
| `position` | int | 排序位置 |
| `rate_updated_at` | string | 汇率更新时间 |
| `flag` | string | 货币图标路径 |
| `currency_symbol_pos` | string | 货币符号位置：`left` 显示在金额左边，`right` 显示在金额右边 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意

1. 配对接口：[多货币-所有货币列表](./all-currencies.md) | [多货币-保存配置](./set.md)。
2. 使用流程：先通过本接口获取当前配置 → 修改 → 调用 [多货币-保存配置](./set.md) 保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-currency/get-currency' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

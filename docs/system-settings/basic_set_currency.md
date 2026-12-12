# 系统-基本设置-保存货币

> 路径：`POST /api/skill/system-setting/basic-set-currency-code`

## 请求参数

SaaS 默认切换受[货币额度规则](../currency/saas-limits.md)限制：单货币时替换，多货币时新增默认会增加数量。`100407012` 超额、`100407011` 额度异常，均停止写入。私有部署保持原逻辑。

以 JSON Body 形式传递。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `currency` | string | 是 | 货币编码，如 `USD`、`EUR`、`CNY` |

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
| `message` | string | 提示信息 |
| `data` | array | 成功时为空数组 `[]` |

## 注意

1. `currency` 必须为有效的货币编码（如 `USD`、`EUR`、`CNY`），可从 [店铺支持的多货币信息](../shop-info/currencies.md) 获取。
2. 更改默认货币后，如果店铺开启了多货币插件，**必须**前往插件执行多货币汇率更新，参看：[插件：多货币](../currency.md)。
3. api：[多货币-获取配置](../currency/config-get.md)，[多货币-获取实时货币汇率](../currency/get-rate.md)，[多货币-保存配置](../currency/set.md)
4. 与 [系统-基本设置-获取](./basic_get.md) 配对，先用 Get 获取当前 `currency` 值，修改后调用本接口。
1. `currency` 必须为有效的货币编码（如 `USD`、`EUR`、`CNY`），可从 [店铺支持的多货币信息](../shop-info/currencies.md)  获取。
2. 更改默认货币后，如果店铺开启了多货币插件，**必须**前往插件执行多货币汇率更新，参看：插件：多货币。
3. api：[多货币-获取配置](../currency/get.md) ， [多货币-获取实时货币汇率](../currency/get-rate.md)， [多货币-保存配置](../currency/set.md)
4. 与 [系统-基本设置-获取](./basic_get.md)   配对，先用 Get 获取当前 `currency` 值，修改后调用本接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-setting/basic-set-currency-code' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "currency": "USD"
}'
```

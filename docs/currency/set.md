# 多货币-保存配置

> 路径：`POST /api/skill/addons-currency/save-currency`
> 保存店铺货币配置，包括多货币开关、前端展示位置、以及完整的货币列表（含汇率、排序等）。添加新货币时，先从 [多货币-所有货币列表](./all-currencies.md) 中选择，设置汇率后加入列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `currency_enable` | int | 是 | 多货币开关：`1` 开启，`2` 关闭 |
| `front_show_position` | int | 否 | 货币切换下拉条显示位置：`1` 页面顶部，`2` 页面底部，`3` 顶部和底部 |
| `currency_list` | array | 是 | 货币列表 |
| `code` | string | 是 | 货币代码，如 `USD` |
| `rate` | number | 是 | 汇率（相对于基础货币） |
| `position` | int | 是 | 排序位置 |

> 说明：提交时每个货币项只需传 `code`、`rate`、`position` 三个字段；`name`、`title`、`symbol`、`flag`、`currency_symbol_pos`、`id` 等字段由系统根据货币代码自动维护，无需（也无须）提交。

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]` |

## 注意
保存前读[额度规则](./saas-limits.md)。SaaS 默认货币自动补入并计数，关闭插件不释放名额；`100407012` 为超额，`100407011` 为额度异常，均停止写入，不换接口绕过。

1. 保存前建议先通过 [多货币-获取配置](./get.md) 拿到完整数据，在此基础上修改
2. 添加新货币时，从 [多货币-所有货币列表](./all-currencies.md) 选择，通过 [多货币-获取实时货币汇率](./get-rate.md) 获取最新汇率后加入 `currency_list`
3. `currency_list` 为完整列表，提交后覆盖原有配置，删除货币时从列表中移除该项即可
4. 基础货币的 `rate` 始终为 `1`
5. `currency_list` 中每个货币项的 `code`、`rate`、`position` 为必填：`rate` 必须大于 0，`position` 必须大于 0；`name`、`title`、`symbol`、`flag`、`currency_symbol_pos`、`id` 无需提交

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-currency/save-currency' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "currency_enable": 1,
    "front_show_position": 3,
    "currency_list": [
        {
            "code": "USD",
            "rate": 1.14370748,
            "position": 1
        }
    ]
}'
```

## 补充说明（实测/建议）
1. 保存前建议先通过 [多货币-获取配置](./get.md) 拿到完整数据，在此基础上修改
2. > 服务端必填：`currency_enable`（缺了报错 "must be 1 or 2"）与 `currency_list`（缺了报错"货币列表信息错误"）**都必须提交**；`front_show_position` 缺失时保持原值（实测确认）。
3. > 官方要求：**只需提交 `code`、`rate`、`position`**；`id`、`name`、`title`、`symbol`、`flag`、`currency_symbol_pos` 无需提交（实测确认，恢复配置仅用 3 字段保存成功）。

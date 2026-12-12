# 多货币 (Currency)

> 子文档目录：`docs/currency/`。
> 插件：Addons Currency — 多货币配置、全量货币池查询、实时汇率。

## 概念

- **店铺已配置货币** — 当前店铺保存的货币列表（含汇率、排序、符号位置），关闭插件后配置仍保留
- **系统全量货币池** — 130+ 种系统支持的所有货币（用于添加新货币时选择）
- **实时汇率** — 按需获取指定货币的最新汇率

## 使用流程

```
获取店铺已配置货币 (get-currency)
  → 如需添加新货币：从全量池选择 (get-all-currencys) → 获取实时汇率 (init-currency-rate)
  → 修改货币列表（汇率、排序等）
  → 保存 (save-currency，全量覆盖）
```

> 🔴 **get 与 set 字段名不一致！不能把 get 结果直接丢给 set。** 必须按下表重命名：
>
> | get-currency 返回 | → save-currency 提交 | 说明 |
> |------|------|------|
> | `enable` | → `currency_enable` | 开关字段**改名** |
> | `list` | → `currency_list` | 列表字段**改名** |
> | `front_show_position` | → `front_show_position` | 同名，直接用 |
>
> 列表项只保留 `id/code/name/title/symbol/rate/position/flag/currency_symbol_pos`；get 多返回的 `shop_id/rate_updated_at/created_at/updated_at` 提交时可丢弃。

> ⚠️ `currency_list` 为完整列表，**全量覆盖**：未在列表中的货币将被删除。必须先 get 拿完整数据作底本，改后再 set。

## API 一览

SaaS 配置查询额外返回 `currency_max`、`currency_used`。默认货币占一个名额，插件关闭不释放已配置名额；默认切换和列表保存都受服务端限制。添加或切换前读[额度规则](./currency/saas-limits.md)。私有部署保留原逻辑。

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取店铺配置 | `/api/skill/addons-currency/get-currency` | GET | [get](./currency/get.md) |
| 保存配置 | `/api/skill/addons-currency/save-currency` | POST | [set](./currency/set.md) |
| 全量货币列表 | `/api/skill/addons-currency/get-all-currencys` | GET | [all-currencies](./currency/all-currencies.md) |
| 获取汇率 | `/api/skill/addons-currency/init-currency-rate` | POST | [get-rate](./currency/get-rate.md) |

## 注意事项

1. 🔴 **get→set 字段改名**：`enable`→`currency_enable`、`list`→`currency_list`（详见上方映射表）。直接拿 get 结果 set 会失败或重置开关。
2. `get-currency`（已配置的）≠ `get-all-currencys`（全量池）
3. 新货币从全量池选择后，通过汇率接口获取实时汇率；新增项 `id` 不传或传 `0`
4. 保存为全量覆盖；基础货币（`shop_base_currency_code`）的 `rate` 始终为 `1`
5. get 返回的 `rate` 为字符串（如 `"1.1437074800"`），set 可传数字或字符串
7. 服务端必填：`currency_enable` 与 `currency_list` 缺失会直接报错；`front_show_position` 缺失时保持原值。列表项只需 `code`/`rate`/`position`（`id`/`name`/`title`/`symbol` 无需提交，实测确认）
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件（本模块为通用插件，B2C/B2B 均可装）

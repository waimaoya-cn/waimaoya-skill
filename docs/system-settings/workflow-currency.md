# 店铺默认货币设置工作流

设置默认货币，并核对其他已配置货币相对于新默认货币的汇率。不要自动换算商品价格或历史订单。

## 1. 读取当前设置和额度

先通过 `GET /api/skill/system-setting/basic-get` 查看 `data.currency`，再通过 `GET /api/skill/addons-currency/get-currency` 查看配置。按 [API 文档](./basic_set_currency.md) 调用，不自行拼接端点。

SaaS 操作必须读 [货币额度规则](../currency/saas-limits.md)：`currency_max` 是允许总数，`currency_used` 包含默认货币。私有部署不返回额度字段，保持原有逻辑。

- 实际只有一种：新默认替换旧货币，仍为一种，不要求提前添加。
- 已配置多种：切换到已有货币不增加数量；切换到新货币时保留旧货币，新增一种。不能超额。
- 不得擅自移除其他货币来凑额度。超额时说明原因，等待用户选择升级或移除哪种货币。
- 目标必须为系统有效代码。`get-all-currencys` 是可选货币池，和已配置列表不同。
- 插件无权限等全局错误按全局规则停止，不走其他路径绕过。

## 2. 保存默认货币

```bash
node scripts/proxy/api-call.js POST /api/skill/system-setting/basic-set-currency-code --data body.json
```

`body.json`：

```json
{"currency":"USD"}
```

服务端校验实际保存后的总数。`100407012` 为超额、`100407011` 为额度异常，停止后续写入并反馈。

成功后调用 `basic-get` 核对 `data.currency`；重新 get 货币配置，核对旧货币是否按规则保留或替换、默认汇率是否为1。

## 3. 核对其他货币汇率

默认切换不自动换算其他汇率。仍有多种货币时，用 `POST /api/skill/addons-currency/init-currency-rate` 查询其他已配置代码相对于新默认的汇率，参数为 `currency_codes` 数组。[汇率接口](../currency/get-rate.md)。

远端接口失败时说明“默认货币已切换，其他货币汇率尚未核对”，不要宣称全部完成，不擅自用1或旧基准汇率兜底。

成功后，以最新 get 返回列表为底本，默认汇率固定1，其他项使用核对后的汇率；保存完整 `currency_list`，同时传 `currency_enable` 和原 `front_show_position`。不要误删货币或重置开关。[保存接口](../currency/set.md) 再次校验额度。

保存后重新 get 核对每项汇率、默认及用量，仅在核对通过后报告完成。

# 系统支付 (Payment)

管理店铺的支付方式：查看全部/已激活支付方式、激活/停用、置顶排序、查看详细配置。

## 核心逻辑

- 每种支付方式有独立 **code**（如 `cod`、`stripe`、`new_paypal`）和 **ID**。
- 可开启（激活）/关闭状态（`status`：1 开启 / 2 关闭）。
- 可置顶/取消置顶，控制前台结账页展示顺序（`position` 数字越小越靠前，未置顶为 null）。
- 每种支付方式的**详细配置不同**（详情接口返回字段随支付方式变化，如 COD 有 pay_name/pay_description/pay_success_note/country 等）。

## API 一览

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 所有列表 | `/api/skill/payment/list` | GET | 查看全部支付方式（含未激活） | [list](./payment/list.md) | `payment_method` 用 code |
| 已激活列表 | `/api/skill/payment/active-payment-list` | GET | 查看已激活支付方式 | [active-list](./payment/active-list.md) | |
| 更新状态 | `/api/skill/payment/update-payment-status` | POST | 激活/停用支付方式 | [update-status](./payment/update-status.md) | 参数是 code 不是 ID |
| 置顶 | `/api/skill/payment/set-payment-top` | POST | 调整前台展示顺序 | [set-top](./payment/set-top.md) | 参数是 ID |
| 取消置顶 | `/api/skill/payment/cancel-payment-top` | POST | 取消置顶 | [cancel-top](./payment/cancel-top.md) | 参数是 ID |
| 详情 | `/api/skill/payment/get-payment-setting` | GET | 查看支付方式详细配置 | [info](./payment/info.md) | 参数是 code |

> ⚠️ **code vs ID**：更新状态/详情用 `payment_method`（code，如 `cod`）；置顶/取消置顶用 `payment_id`（ID）。两者都从 [所有列表](./payment/list.md) 获取。

## 使用流程

```
1. list 查看全部支付方式 → 拿到 code + id
2. update-payment-status（code + status）激活/停用
3. set-payment-top / cancel-payment-top（id）调整排序
4. get-payment-setting（code）查看详细配置
```

## 重要规则

1. `refund_online`（是否支持线上退款）、`need_billing_address`（是否需要账单地址）返回为字符串 `"true"`/`"false"`。
2. logo/showimg 为相对路径，通过 [网站基础 URL](./shop-info/site_base_url.md) 的 `api_base_url` 拼接完整地址。
3. 修改支付方式前先调 [详情](./payment/info.md) 获取当前配置，再按该支付方式的字段结构提交。

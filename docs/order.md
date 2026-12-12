# 订单管理 (Orders)

> 子文档目录：`docs/order/`。

## 概念层级

```
订单流
  ├── 未完成订单 (Pending)
  │   ├── 顾客中断支付/仅填地址 → recall_status = 1 或 2
  │   └── 可操作：强制支付、更改折扣、取消折扣、取消订单
  ↓ （成功下单，recall_status 更改为 3，记录 recalled_at）
  ├── 待处理订单 (Processing)
  │   ├── 已提交完成，进入订单处理流程 → recall_status = 3
  │   ├── 可操作：发货、收货、取消订单、归档
  │   └── 发货包裹 (Fulfillment)
  │       ├── 一个订单 ≥ 1 个包裹，每个包裹含若干商品
  │       ├── 包裹状态：已发货(2) → 已收货(3)
  │       └── 可操作：取消发货、确认收货、取消收货(多包裹)、更新物流
  ↓ （全部包裹收货 + 售后完成）
  └── 归档订单 (Archived) → 可取消归档回退
```

- **未完成订单 (Pending)**：顾客结账流程中断。通过 `order_info.recall_status` 值 `1`/`2` 判断。可从 [未完成列表](./order/list-pending.md) 筛选。
- **待处理订单 (Processing)**：顾客成功下单、订单已提交完成，涵盖待发货、部分/全部发货、已收货等订单。`order_info.recall_status = 3`，`recalled_at` 为成功下单时间。列表通过 `order_processing_status` 细分阶段；不能将待处理直接等同于已支付，支付状态另看 `payment_status` / `payed_at`。从 [待处理列表](./order/list-recalled.md) 筛选。
- **操作前置检查**：几乎每个写操作前，都必须先调用 [订单详情](./order/info.md) 查看对应的 `can_*` 权限字段。

> `recall_status` 在不同 API 中含义不同，详见 [订单详情](./order/info.md) 注意事项。

> 📘 **工作流**：需要发货？直接看 [订单发货完整流程](./order/workflow-ship.md)。

---

## API 一览

### 订单查询与信息 (Query & Info) — 4 个 API

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 待处理订单列表 | `/api/skill/order/get-order-list` | GET | 查询已提交完成的订单（分页+成功下单时间等筛选） | [list](./order/list-recalled.md) | `order_processing_status` 细筛 |
| 未完成订单列表 | `/api/skill/order/get-pending-order-list` | GET | 查询流程中断的订单 | [list](./order/list-pending.md) | `recall_status` 筛可召回 |
| 订单详情 | `/api/skill/order/get-order-info` | GET | **所有操作入口**：查看订单全貌 + `can_*` 权限 | [info](./order/info.md) | 仅支持必填 `order_number`，不支持 `order_id` |
| 历史日志 | `/api/skill/order/get-order-logs` | GET | 查看订单操作记录（倒序） | [log](./order/history-log.md) | |

### 订单数据维护 (Data) — 7 个 API

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 后台创建订单 | `/api/skill/order/create-order` | POST | 手动建单 | [create](./order/create.md) | 需完整收货地址+商品 |
| 获取收货地址 | `/api/skill/order/get-shipping-address` | GET | 修改前获取地址+权限校验 | [get](./order/address-get.md) | 返回 `isCanChangeAddress` |
| 修改收货地址 | `/api/skill/order/change-shipping-address` | POST | 修改地址 | [set](./order/address-set.md) | 先检查 `isCanChangeAddress` |
| 添加标签 | `/api/skill/order/add-order-tag` | POST | 给订单贴标签（可多次） | [add](./order/tag-add.md) | |
| 删除标签 | `/api/skill/order/delete-order-tag` | POST | 移除标签 | [delete](./order/tag-delete.md) | `tag` 必须已存在 |
| 保存备注 | `/api/skill/order/update-order-note` | POST | 修改后台备注 | [save](./order/remark-save.md) | ⚠️ 全量覆盖原有 |
| 归档 / 取消归档 | — | — | 见下方 | — | — |

### 订单流转操作 (Flow) — 6 个 API

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 取消待处理订单 | `/api/skill/order/order-cancel` | POST | 取消已提交完成的订单 | [cancel](./order/cancel.md) | `order_info.recall_status` 须为 `3`；检查 `data.can_cancel` |
| 取消未完成订单 | `/api/skill/order/cancel-pending-order` | POST | 取消流程中断的订单（批量） | [pending-cancel](./order/pending-cancel.md) | `recall_status` 须为 `1`/`2` |
| 强制支付 | `/api/skill/order/order-force-payed` | POST | Webhook 丢失时补标记 | [force-pay](./order/force-pay.md) | 订单必须已完成结账流程 |
| 更改折扣 | `/api/skill/order/change-pending-order-discount-amount` | POST | 调整未支付订单优惠 | [change-discount](./order/pending-change-discount.md) | `discount_type`: `1`=固定, `2`=比例 |
| 取消折扣 | `/api/skill/order/remove-pending-order-discount` | POST | 移除订单折扣 | [cancel-discount](./order/pending-cancel-discount.md) | |
| 归档 | `/api/skill/order/order-archive` | POST | 归档已完成订单（批量） | [archive](./order/archive.md) | 检查 `can_archived` |
| 取消归档 | `/api/skill/order/order-archive-cancel` | POST | 取消归档回退（批量） | [cancel](./order/archive-cancel.md) | 检查 `can_cancel_archived` |

### 包裹发货 (Fulfillment) — 7 个 API

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 可发货商品 | `/api/skill/order/get-order-fulfill-product-list` | GET | 发货前获取未发商品 | [products](./order/fulfill-product-list.md) | |
| 创建发货 | `/api/skill/order/order-fulfill` | POST | 创建包裹发货 | [dispatch](./order/fulfill-dispatch.md) | 一订单可多包裹；需传物流+商品 |
| 已发货包裹列表 | `/api/skill/order/get-shiped-package-list` | GET | 查看所有包裹及状态 | [list](./order/fulfill-shipped-list.md) | 包裹 `status` 决定可执行操作 |
| 取消发货 | `/api/skill/order/order-fulfill-cancel` | POST | 撤回已发货包裹 | [cancel](./order/fulfill-cancel.md) | `status` 须为 `2` |
| 确认收货 | `/api/skill/order/order-receive` | POST | 标记包裹已收货 | [receive](./order/fulfill-receive.md) | |
| 取消收货 | `/api/skill/order/order-receive-cancel` | POST | 撤回收货（仅多包裹场景） | [cancel-receive](./order/fulfill-cancel-receive.md) | 检查 `can_cancel_fulfill` |
| 更新物流 | `/api/skill/order/update-order-fulfill` | POST | 修改物流公司/单号 | [update-shipping](./order/fulfill-update-shipping.md) | `status` 须为 `2` |

---

## 关键状态枚举

### recall_status（订单流程关键字段）

| 值 | 订单类型 | 含义 |
|:--:|---------|------|
| `1` | 未完成 | 不可召回（结账中断过久或已支付但未完成） |
| `2` | 未完成 | 可召回（可发召回邮件提醒支付） |
| `3` | 待处理 | 已召回/成功下单；更改为此值的时间记为 `recalled_at`，不代表支付状态 |

> ⚠️ 区分 API：`order-info` 详情中 `order_info.recall_status` 用 `1`/`2`/`3`；列表筛选参数 `recall_status` 仅 `1`/`2`。

### 时间字段与筛选

- `created_at`：订单创建时间，筛选用 `created_at_begin` + `created_at_end`。
- `recalled_at`：成功下单时间（召回成功时间），筛选用 `recalled_at_begin` + `recalled_at_end`；可用 `orderBy=recalled_at` 排序。
- `payed_at`：支付时间，筛选用 `payed_at_begin` + `payed_at_end`。
- `fulfilled_at`：发货时间，筛选用 `fulfilled_at_begin` + `fulfilled_at_end`。

上述时间区间在待处理订单列表中需成对传入，单独传一端不生效；未完成列表仅支持其文档列出的筛选参数，不能照搬待处理列表参数。

### order_status

`1` = 结账初始 / `2` = 已创建 / `3` = 归档 / `4` = 已取消

### payment_status

`1` = 初始状态 / `2` = 待支付 / `21` = 等待支付审核 / `3` = 已支付 / `4` = 已部分退款 / `5` = 已全部退款

### fulfillment_status

`1` = 初始 / `2` = 未发货 / `3` = 挂起 / `4` = 部分发货 / `5` = 全部发货 / `6` = 部分收货 / `7` = 全部收货 / `8` = 已全部退货

### 包裹 status

`1` = 等待发货 / `2` = 已发货 / `3` = 已收货

---

## 场景入口

### 查询订单

```bash
# 待处理订单
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-list?pageNum=1&pageSize=20"

# 未完成订单
node scripts/proxy/api-call.js GET "/api/skill/order/get-pending-order-list?pageNum=1&pageSize=20"

# 待处理 + 筛选：待发货 + 时间范围
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-list?pageNum=1&order_processing_status=1&created_at_begin=2026-05-01&created_at_end=2026-06-01"

# 搜索特定顾客邮箱
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-list?search_key=customer_email&search_val=customer@example.com"

# 按成功下单时间筛选，不要误用 created_at 或 payed_at
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-list?recalled_at_begin=2026-09-01&recalled_at_end=2026-09-03&orderBy=recalled_at&orderDirect=desc"

# 查看订单详情（所有操作的前置步骤）
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-info?order_number=E528504573115869"
```

### 完整发货流程

```bash
# 1. 获取可发货商品
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-fulfill-product-list?order_number=ORDER_NUMBER_FROM_API"

# 2. 创建包裹发货
node scripts/proxy/api-call.js POST /api/skill/order/order-fulfill --data fulfill-body.json
# fulfill-body.json: {"tracking_company":"SF","tracking_number":"5465465464","order_number":"ORDER_NUMBER_FROM_API","items":[{"order_item_id":7801,"variant_id":48946,"qty":1}]}

# 3. 查看已发货包裹
node scripts/proxy/api-call.js GET "/api/skill/order/get-shiped-package-list?order_id=6414"

# 4. 确认收货
'{"order_number":"ORDER_NUMBER_FROM_API","fulfillment_id":305}' | node scripts/proxy/api-call.js POST /api/skill/order/order-receive
```

### 修改收货地址

```bash
# 1. 获取地址 + 检查 isCanChangeAddress
node scripts/proxy/api-call.js GET "/api/skill/order/get-shipping-address?order_id=6416"

# 2. 修改提交（isCanChangeAddress === true 时）
node scripts/proxy/api-call.js POST /api/skill/order/change-shipping-address --data address-body.json
```

### 取消订单（区分类型）

```bash
# 待处理订单取消：先查详情 → recall_status 须为 3, can_cancel 须为 true
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-info?order_number=ORDER_NUMBER_FROM_API"
'{"order_number":"ORDER_NUMBER_FROM_API"}' | node scripts/proxy/api-call.js POST /api/skill/order/order-cancel

# 未完成订单取消（批量）
'{"order_numbers":["ORDER_NUMBER_FROM_API","ORDER_NUMBER_FROM_API"]}' | node scripts/proxy/api-call.js POST /api/skill/order/cancel-pending-order
```

# 订单发货工作流

> 端到端指南：从获取订单到完成发货的完整步骤。

## 流程总览

```
① 查订单详情 → ② 检查 can_fulfill → ③ 查可发货商品
       ↓
④ 用户确认物流+商品 → ⑤ 创建包裹 → ⑥ (可选)确认收货
```

## 准备

发货前用户需要提供：物流公司名称、物流单号。包裹默认一个，多包裹可重复步骤⑤。

---

## 步骤详解

### ① 查订单详情

```bash
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-info?order_number=ORDER_NUMBER_FROM_API"
```

**关键返回字段**：

| 字段 | 用途 |
|------|------|
| `data.order_info.recall_status` | 必须为 `3`（成功下单）；不是支付状态 |
| `data.can_fulfill` | 必须为 `true`；权限字段在 data 顶层 |
| `data.order_info.fulfillment_status` | 了解当前发货进度 |
| `data.order_info.base_subtotal` | 商品小计（基础货币），向用户确认时同时注明币种 |
| `data.order_info.shippingAddress` | 收货地址，发货前向用户核对 |

### ② 前置校验

```
如果 data.order_info.recall_status ≠ 3：
  → 停止，告诉用户"该订单尚未成功下单，不能按待处理订单发货"
如果 data.can_fulfill !== true：
  → 停止，告诉用户"该订单当前不允许发货（可能已全部发货或已归档）"
```

> **不要跳过这一步**。can_fulfill 会覆盖所有边界情况：已部分发货但仍可继续发货时仍为 `true`。

### ③	查可发货商品

```bash
node scripts/proxy/api-call.js GET "/api/skill/order/get-order-fulfill-product-list?order_number=ORDER_NUMBER_FROM_API"
```

返回每项含 `order_item_id`、`variant_id`、`qty`（可发货数量）、`title`。把所有可发货商品列出来让用户选择。

> 如果返回空列表 `[(`：该订单所有商品都已发货或无法发货。

### ④ 核对信息

向用户展示：

```
📦 订单 #ORDER_NUMBER_FROM_API
   金额: ¥2,728.25
   收货人: 张三, 138xxxx, 广东省深圳市...

📋 可发货商品:
   1. 黑色T恤 (order_item_id=7801, 可发2件)
   2. 白色短裤 (order_item_id=7802, 可发1件)

物流: 顺丰 SF / 单号 5465465464

确认发货以上商品？(可修改数量)
```

用户可能回复：
- "确认" → 继续⑤
- "只发T恤" / "7801 发1件" → 调整 items 后继续
- "物流用圆通，单号 abc123" → 更新参数后继续

### ⑤ 创建包裹

```bash
'{
  "tracking_company": "SF",
  "tracking_number": "5465465464",
  "order_number": "ORDER_NUMBER_FROM_API",
  "items": [
    {"order_item_id": 7801, "variant_id": 48946, "qty": 2}
  (
}' | node scripts/proxy/api-call.js POST /api/skill/order/order-fulfill
```

**参数说明**：

| 字段 | 来源 | 说明 |
|------|------|------|
| `tracking_company` | 用户提供 | 物流公司名称 |
| `tracking_number` | 用户提供 | 物流单号 |
| `order_number` | 步骤① | 订单编号 |
| `items[(.order_item_id` | 步骤③ | 订单商品项 ID |
| `items[(.variant_id` | 步骤③ | 商品变体 ID |
| `items[(.qty` | 步骤③（可减） | 本次发出数量，≤ 可发数量 |

**费用生成参数**（可选，如需生成运单）：

| 参数 | 说明 |
|------|------|
| `total_package_weight` | 包裹总重量 |
| `length_unit` | 长度单位 `in` / `cm` |
| `weight_unit` | 重量单位 `kg` / `g` / `oz` / `lb` |

**响应判断**：

```
code === 200 → 发货成功，返回包裹 fulfillment_id
code === 100501006 → 国家未开通物流，检查配送方案
其他 → 读 message 排查
```

**多包裹场景**：如有剩余商品未发，重复步骤③→⑤。

### ⑥ (可选) 确认收货

```bash
'{"order_number":"ORDER_NUMBER_FROM_API","fulfillment_id":305}' | node scripts/proxy/api-call.js POST /api/skill/order/order-receive
```

此步仅当用户主动要求时执行。默认发货后不需要立刻收货。

---

## 异常处理

| 场景 | 处理 |
|------|------|
| `can_fulfill` 为 `false` 但用户认为有货可发 | 调详情看看 `order_processing_status` / `fulfillment_status` |
| 发货成功但没有物流单号 | 可通过 [更新物流((docs/order/order-fulfill-update-shipping.md) 补填 |
| 物流单号填错了 | 调 [取消发货((docs/order/order-fulfill-cancel.md) 撤回后重新发货 |
| 用户要求部分发货、部分取消 | 先发货可发的，不可发的需要取消订单（已支付订单调 [order-cancel((docs/order/order-cancel.md)） |

---

## 相关文档

| 步骤 | API 文档 |
|------|----------|
| ① | [订单详情((docs/order/order-info.md) |
| ③ | [可发货商品列表((docs/order/order-fulfill-product-list.md) |
| ⑤ | [创建发货((docs/order/order-fulfill-dispatch.md) |
| ⑥ | [确认收货((docs/order/order-fulfill-receive.md) |
| 取消物流 | [取消发货((docs/order/order-fulfill-cancel.md) |
| 改物流 | [更新物流((docs/order/order-fulfill-update-shipping.md) |

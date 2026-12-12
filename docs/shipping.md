# 系统物流 (Shipping)

> 别名：设置运费、设置快递、设置配送
> 子文档目录：`docs/shipping/`。

## 概念层级

```
物流方案 (Shipping)
├── 配送区域 (Zone) 1  →  覆盖国家A + 运费规则
├── 配送区域 (Zone) 2  →  覆盖国家B + 运费规则
└── 配送区域 (Zone) 3  →  覆盖其他国家（兜底）
```

- **物流方案**：相当于快递公司的某项服务，如「DHL 空运」「EMS 小包」「EMS 船运」。系统中可创建多个物流方案。
- **配送区域 (Zone)**：每个物流方案下创建一个或多个配送区域，针对不同国家/地区设置独立的运费计算规则。一个国家和省份只能属于一个配送区域。

> 国家/省份数据从 [店铺信息 > 国家与省份](./shop-info/country_list.md) 获取。创建/更新配送方案前，必须调 [已占用国家列表](./shipping/zone-countries.md) 避免冲突。


---


## 工作流 🆕

**[物流配送方案工作流](./shipping/workflow-setup.md)** — 二段式提交（检查→确认→执行），覆盖：

- 新建/指定物流方案 → 验证存在性
- 多配送区域冲突检查（已占用 + 内部重复 + `"*"` 兜底）
- 强制覆盖旧 Zone
- 按重量/价格/数量三种计费方式的 Zone 创建

> 用户说「设置运费」「设置快递」「设置配送」时，**优先走工作流**。


---

## API 一览

### 物流方案 (Shipping)

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 列表 | `/api/skill/shipping/get-shipping-list` | GET | 查看所有物流方案及配送区域 | [list](./shipping/shipping-list.md) | |
| 详情 | `/api/skill/shipping/get-shipping-info` | GET | 更新物流方案前获取现有数据（含 zones） | [info](./shipping/shipping-info.md) | |
| 创建 | `/api/skill/shipping/create-shipping` | POST | 新增物流方案（如 DHL 空运） | [create](./shipping/shipping-create.md) | |
| 更新 | `/api/skill/shipping/update-shipping` | POST | 全量更新物流方案 | [update](./shipping/shipping-update.md) | ⚠️ 全量覆盖 |
| 修改状态 | `/api/skill/shipping/change-shipping-status` | POST | 单独开关物流方案 | [change-status](./shipping/shipping-change-status.md) | |
| 删除 | `/api/skill/shipping/delete-shipping` | POST | 删除物流方案 | [delete](./shipping/shipping-delete.md) | |

### 配送方案 (Zone)

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 详情 | `/api/skill/shipping/get-shipping-zone-info` | GET | 更新前获取配送方案数据 | [info](./shipping/zone-info.md) | |
| 已占用国家 | `/api/skill/shipping/get-shipping-selected-country-and-provinces` | GET | 创建/更新前排查国家冲突 | [countries](./shipping/zone-countries.md) | 创建不传 zone_id，更新时传 |
| 创建 | `/api/skill/shipping/shipping-create-zone` | POST | 新增配送方案（含运费规则） | [create](./shipping/zone-create.md) | 冲突 → code 100501006 |
| 更新 | `/api/skill/shipping/shipping-update-zone` | POST | 全量更新配送方案 | [update](./shipping/zone-update.md) | ⚠️ 全量覆盖 |
| 删除 | `/api/skill/shipping/shipping-delete-zone` | POST | 删除配送方案 | [delete](./shipping/zone-delete.md) | |

---

## 三种计费方式速览

| type | 字段 | 说明 |
|:----:|------|------|
| `1` | `weight_based_shipping_rates[]` | 按商品总重量（g），区间匹配，可固定运费或公式 |
| `2` | `price_based_shipping_rates[]` | 按商品总价格，区间匹配，可固定运费或公式 |
| `3` | `qty_based_shipping_rates{}` | 按商品总数量，首件/续件计费 + 满件免运费 |

> **区间匹配规则**：左闭右开 `start <= 值 < end`，最后一个区间 `end` 较大表示「以上」。
> **公式变量**：`{weight}` = 商品总重量（g）、`{price}` = 商品总价格。

---

## 零散场景

以下为单步操作场景，批量设置请走工作流。

**获取物流方案列表**

```bash
node scripts/proxy/api-call.js GET /api/skill/shipping/get-shipping-list
```

**获取国家/省份数据**

```bash
node scripts/proxy/api-call.js GET /api/skill/base/get-country-list
```

**修改运费**

```bash
# 1. 获取当前数据
node scripts/proxy/api-call.js GET "/api/skill/shipping/get-shipping-zone-info?shipping_id=51&shipping_zone_id=100"

# 2. 修改后全量提交
node scripts/proxy/api-call.js POST /api/skill/shipping/shipping-update-zone '<BODY>'
```

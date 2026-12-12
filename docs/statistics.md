# 店铺数据统计 (Statistics)

> 子文档目录：`docs/statistics/`。

## 概念

提供店铺经营数据的多维度统计分析，包括经营概览、图表数据和销售排行。**不同店铺类型可访问的 API 不同**，调用前需先通过店铺信息确认类型。

## 店铺类型限制

```
shop_type = 10（B2C）
  ├── ✅ B2C 经营概览    GET /api/skill/overview/b2c-shop
  ├── ✅ 订单统计图表    GET /api/skill/data/get-order-data
  ├── ✅ 商品销售排行    GET /api/skill/data/get-product-ranking-data
  ├── ✅ 变体销售排行    GET /api/skill/data/get-product-variant-ranking-data
  ├── ✅ 顾客统计图表    GET /api/skill/data/get-customer-data
  └── ✅ 商品统计图表    GET /api/skill/data/get-product-data

shop_type = 20（B2B）
  ├── ✅ B2B 经营概览    GET /api/skill/overview/b2b-shop
  ├── ✅ 顾客统计图表    GET /api/skill/data/get-customer-data
  ├── ✅ 商品统计图表    GET /api/skill/data/get-product-data
  ├── ❌ 订单统计图表
  ├── ❌ 商品销售排行
  └── ❌ 变体销售排行
```

**判断店铺类型**：通过 [店铺基本信息](./shop-info/init.md)（`GET /api/skill/base/init`），会话配置时已自动调用，结果在 `temp/init.json`。取返回的 `shop_type` 字段：`10` = B2C，`20` = B2B。

## API 一览

### 经营概览（2 个）

| 操作 | 路径 | 店铺类型 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| B2C 概览 | `/api/skill/overview/b2c-shop` | B2C | 商品/顾客/订单/询盘数 + 店铺基本信息 | [b2c-dashboard](./statistics/b2c-dashboard.md) | 无参数 |
| B2B 概览 | `/api/skill/overview/b2b-shop` | B2B | 商品/顾客/询盘数 + 店铺基本信息 | [b2b-dashboard](./statistics/b2b-dashboard.md) | B2B 无订单统计，用询盘替代 |

### 图表数据（3 个）

| 操作 | 路径 | 店铺类型 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 顾客统计 | `/api/skill/data/get-customer-data` | 通用 | 新增用户/注册/订阅/下单等趋势 | [customer](./statistics/customer.md) | quantum=day/month/year |
| 订单统计 | `/api/skill/data/get-order-data` | B2C | 订单数/金额/退款/客单价趋势 | [order](./statistics/order.md) | 仅 B2C |
| 商品统计 | `/api/skill/data/get-product-data` | 通用 | 商品创建数 + 销售数趋势 | [product](./statistics/product.md) | |

### 销售排行（2 个）

| 操作 | 路径 | 店铺类型 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 商品排行 | `/api/skill/data/get-product-ranking-data` | B2C | 按销量/金额排序的商品列表 | [product-sales](./statistics/product-sales.md) | 分页，sort=product_sale_count/amount |
| 变体排行 | `/api/skill/data/get-product-variant-ranking-data` | B2C | 按销量/金额排序的变体列表 | [variant-sales](./statistics/variant-sales.md) | 按变体维度统计 |

### 图表数据公共结构

所有图表 API (customer/order/product) 返回格式完全相同：

```json
{
  "total_count": { "指标A": "...", "指标B": "..." },
  "echart_data": {
    "2026-05": { "指标A": "...", "指标B": "..." },
    "2026-06": { "指标A": "...", "指标B": "..." }
  }
}
```

- `total_count`: 时间区间汇总值
- `echart_data`: 按 quantum 分组的时序数据，key 格式：`day`→YYYY-MM-DD / `month`→YYYY-MM / `year`→YYYY
- 三个必填参数：`quantum` / `begin_date` / `end_date`（`YYYY-MM-DD HH:mm:ss`）

## 场景入口

```bash
# 获取店铺类型（已有 init.json 则跳过）
node scripts/proxy/api-call.js GET /api/skill/base/init

# B2C 经营概览
node scripts/proxy/api-call.js GET /api/skill/overview/b2c-shop

# B2B 经营概览
node scripts/proxy/api-call.js GET /api/skill/overview/b2b-shop

# 顾客统计（按月）
node scripts/proxy/api-call.js GET "/api/skill/data/get-customer-data?quantum=month&begin_date=2026-05-01%2000:00:00&end_date=2026-06-04%2023:59:59"

# 订单统计（仅有 B2C）
node scripts/proxy/api-call.js GET "/api/skill/data/get-order-data?quantum=month&begin_date=2026-05-01%2000:00:00&end_date=2026-06-04%2023:59:59"

# 商品统计
node scripts/proxy/api-call.js GET "/api/skill/data/get-product-data?quantum=month&begin_date=2026-05-01%2000:00:00&end_date=2026-06-04%2023:59:59"

# 商品销售排行
node scripts/proxy/api-call.js GET "/api/skill/data/get-product-ranking-data?begin_date=2026-05-01%2000:00:00&end_date=2026-06-04%2023:59:59&sort=product_sale_amount&direction=desc"

# 变体销售排行
node scripts/proxy/api-call.js GET "/api/skill/data/get-product-variant-ranking-data?begin_date=2026-05-01%2000:00:00&end_date=2026-06-04%2023:59:59"
```

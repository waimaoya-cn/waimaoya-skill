# 优惠券管理 (Coupons)

> 子文档目录：`docs/coupon/`。

## 概念

商家后台创建优惠券后，顾客在商品详情页或优惠券专页可看到优惠券码。商家可给顾客发邮件附带优惠券，或召回邮件中订单结账 URL 自动带上券码——顾客访问此 URL 时优惠券自动生效。下单后在后台可查看优惠券使用情况。

## 概念层级

```
优惠券生命周期
  ├── 创建（status=1激活/2关闭，手动设置starts_at/ends_at）
  │   ├── 未开始：activity_status=1（当前时间 < starts_at）
  │   ├── 进行中：activity_status=2（starts_at ≤ 当前时间 ≤ ends_at 或 ends_at=0）
  │   └── 已结束：activity_status=3（当前时间 > ends_at）
  │
  ├── 顾客使用 → 订单占用优惠券（coupon_use_status=1 未召回）
  │   └── 顾客支付 → 优惠券正式计入统计（coupon_use_status=2 已召回）
  │
  ├── 提前结束（disable） → ends_at=当前时间, activity_status→3
  │   └── 恢复：update ends_at 到未来 → activity_status→2
  │
  └── 删除 → 不可逆
```

- **activity_status** 是动态计算字段（基于当前时间 vs starts_at/ends_at），不可直接修改。
- **status** 控制开关（1=激活/2=关闭）。
- **coupon_use_status** 在统计中出现：`1`=订单占用但未支付，`2`=已支付计入统计。

## 关键枚举

### status / activity_status

| 字段 | 值 | 含义 |
|------|:--:|------|
| `status` | `1` | 激活 |
| `status` | `2` | 关闭 |
| `activity_status` | `1` | 未开始 |
| `activity_status` | `2` | 进行中 |
| `activity_status` | `3` | 已结束 |

### value_type

`1` = 固定金额 / `2` = 百分比

### product_selection_type

`1` = 全部商品 / `2` = 指定商品 / `3` = 指定专辑

### minimum_requirements_type

`1` = 无限制 / `2` = 最低金额 / `3` = 最低数量

## API 一览

### 基础查询（3 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 全部列表 | `/api/skill/coupon/list` | GET | 分页查询，按 title/code/activity_status/创建时间筛选 | [list](./coupon/list.md) | `activity_status` 动态计算 |
| 激活列表 | `/api/skill/coupon/get-all-active-list` | GET | 获取进行中优惠券精简列表（id/code/title） | [active-list](./coupon/active-list.md) | 仅返回进行中；用于下拉框 |
| 详情 | `/api/skill/coupon/info` | GET | 更新前获取完整数据 | [info](./coupon/info.md) | |

### 数据维护（3 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 创建 | `/api/skill/coupon/create` | POST | 新建优惠券 | [create](./coupon/create.md) | `ends_at=""` 表示不限时；参数多 |
| 更新 | `/api/skill/coupon/update` | POST | 修改优惠券 | [update](./coupon/update.md) | ⚠️ 全量覆盖；先 info |
| 删除 | `/api/skill/coupon/delete` | POST | 删除（支持批量） | [delete](./coupon/delete.md) | ⚠️ 不可逆 |

### 状态操作（2 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 关闭/提前结束 | `/api/skill/coupon/disable` | POST | 批量提前结束进行中优惠券 | [disable](./coupon/disable.md) | `ends_at`→当前时间；可恢复（update） |
| 生成券码 | `/api/skill/coupon/generate-coupon-code` | GET | 自动生成随机优惠券码 | [generate](./coupon/generate.md) | 创建时用 |

### 营销统计（3 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 单个统计 | `/api/skill/coupon/get-coupon-statistics` | GET | 查看单个券的统计+使用订单列表 | [statistics-info](./coupon/statistics-info.md) | `tem_use_count`/`used_count` 区分占用 vs 使用 |
| 全部统计列表 | `/api/skill/coupon/get-all-coupon-statistics` | GET | 所有券的统计列表（按券维度） | [statistics-list](./coupon/statistics-list.md) | 含 `coupon` 嵌套基本信息；支持时间筛选 |
| 全部汇总 | `/api/skill/coupon/get-all-statistics` | GET | 所有优惠券的汇总合并数据 | [statistics-all](./coupon/statistics-all.md) | 全局指标（占比/客单价/连带率） |

## 场景入口

### 创建优惠券

```bash
# 1. 生成随机券码
node scripts/proxy/api-call.js GET /api/skill/coupon/generate-coupon-code

# 2. 创建（先用 --data 文件）
node scripts/proxy/api-call.js POST /api/skill/coupon/create --data coupon-body.json
```

`coupon-body.json` 参考 [创建文档](./coupon/create.md) 的 cURL 请求体。

### 查看与修改

```bash
# 查看全部列表（可按 activity_status 筛选进行中）
node scripts/proxy/api-call.js GET "/api/skill/coupon/list?pageNum=1"

# 查看进行中的精简列表（下拉框）
node scripts/proxy/api-call.js GET /api/skill/coupon/get-all-active-list

# 查看详情 → 修改 → 全量更新
node scripts/proxy/api-call.js GET "/api/skill/coupon/info?id=69"
# 改字段后提交：
node scripts/proxy/api-call.js POST /api/skill/coupon/update --data coupon-update.json

# 提前结束优惠券
'{"ids":[68]}' | node scripts/proxy/api-call.js POST /api/skill/coupon/disable

# 删除
'{"ids":[68]}' | node scripts/proxy/api-call.js POST /api/skill/coupon/delete
```

### 查看统计

```bash
# 单个优惠券统计 + 使用订单
node scripts/proxy/api-call.js GET "/api/skill/coupon/get-coupon-statistics?coupon_id=69"

# 所有优惠券统计列表（按时间筛选）
node scripts/proxy/api-call.js GET "/api/skill/coupon/get-all-coupon-statistics?created_at_begin=2026-05-05&created_at_end=2026-06-04"

# 全部汇总统计
node scripts/proxy/api-call.js GET "/api/skill/coupon/get-all-statistics?created_at_begin=2026-05-01&created_at_end=2026-06-04"
```

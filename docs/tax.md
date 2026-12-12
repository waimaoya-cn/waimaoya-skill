# 系统税费 (Tax / Rate)

> 子文档目录：`docs/tax/`。

## 概念层级

```
基础税费 (Base Tax)
  ├── 国家 A  默认税率 + 省/州独立税率
  └── 国家 B  默认税率

自定义税费方案 (Custom Tax)
  ├── 方案 1 "会员专享"
  │   ├── 关联商品 [7048, 7049]
  │   ├── 国家 GB 税率 2.6%
  │   └── 国家 US 税率 2.9%（州 AS 2.34%）
  ├── 方案 2 "贵重品"
  │   ├── 关联商品 [7001]
  │   └── ...
  └── 方案 N
```

**结账匹配规则**：订单商品 → 先匹配自定义税费方案 → 匹配到则用自定义税率 → 未匹配则用基础税费（兜底）。

- **基础税费**：对开启税费的所有商品生效，优先级最低但托底。可按国家+省份设置不同税率。
- **自定义税费方案**：可创建多个。每个方案关联特定商品，对这些商品单独设置税率。一个商品只能属于一个自定义方案。

> 国家/省份数据来源于 [店铺信息 > 国家与省份](./shop-info/country_list.md)。

---

## API 一览

### 基础税费 (Base Tax) — 4 个 API

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 列表 | `/api/skill/tax/get-base-tax-list` | GET | 查看已配置国家税率 | [list](./tax/base-list.md) | |
| 详情 | `/api/skill/tax/get-base-tax-info` | GET | 查看某国默认+州税率 | [info](./tax/base-info.md) | |
| 保存 | `/api/skill/tax/save-base-tax` | POST | 设置某国默认+州税率 | [save](./tax/base-save.md) | ⚠️ 全量覆盖 |
| 修改状态 | `/api/skill/tax/change-base-tax-status` | POST | 开启/关闭某国税费 | [change-status](./tax/base-change-status.md) | |

### 自定义税费方案 (Custom Tax) — 9 个 API

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 列表 | `/api/skill/tax/get-custom-tax-list` | GET | 查看所有自定义方案 | [list](./tax/custom-list.md) | |
| 详情 | `/api/skill/tax/get-custom-tax-info` | GET | 查看方案基本信息 | [info](./tax/custom-info.md) | |
| 创建 | `/api/skill/tax/create-custom-tax` | POST | 新建方案 | [create](./tax/custom-create.md) | |
| 更新名称 | `/api/skill/tax/update-custom-tax` | POST | 修改方案名称 | [update](./tax/custom-update.md) | |
| 关联商品列表 | `/api/skill/tax/get-custom-tax-products` | GET | 查看方案关联的商品 | [product-list](./tax/custom-product-list.md) | |
| 更新关联商品 | `/api/skill/tax/update-custom-tax-products` | POST | 批量添加/移除商品 | [product-update](./tax/custom-product-update.md) | 一商品只能属一个方案 |
| 国家税费列表 | `/api/skill/tax/get-custom-tax-country-taxs` | GET | 查看方案的国家税率 | [country-tax-list](./tax/custom-country-tax-list.md) | |
| 保存国家税费 | `/api/skill/tax/save-custom-tax-country-taxs` | POST | 设置方案的国家+州税率 | [country-tax-save](./tax/custom-country-tax-save.md) | 新建时 id 传 `""`，非数字 |
| 删除方案 | `/api/skill/tax/delete-custom-tax` | POST | 删除自定义税费方案 | [delete](./tax/custom-delete.md) | |

---

## 场景入口

**配置基础税费（兜底）**

```bash
# 1. 获取国家/省份数据
node scripts/proxy/api-call.js GET /api/skill/base/get-country-list

# 2. 设置 US 默认 8%，州 AL 6.34%、AK 5.34%
'{"country_code":"US","country_tax":"8","country_taxs":[{"state_code":"AL","tax":6.34},{"state_code":"AK","tax":5.34}]}' | node scripts/proxy/api-call.js POST /api/skill/tax/save-base-tax

# 3. 确认已配置
node scripts/proxy/api-call.js GET /api/skill/tax/get-base-tax-list

# 4. 确保 US 状态开启
'{"country_code":"US","status":1}' | node scripts/proxy/api-call.js POST /api/skill/tax/change-base-tax-status
```

**创建自定义税费方案（特定商品享受不同税率）**

```bash
# 1. 创建方案
node scripts/proxy/api-call.js POST /api/skill/tax/create-custom-tax --data temp/body.json
# temp/body.json: {"title":"会员专享"}
# → 记下返回的 id，假设为 23

# 2. 关联商品
'{"tax_custom_id":23,"add_product_ids":[7048,7049],"del_product_ids":[]}' | node scripts/proxy/api-call.js POST /api/skill/tax/update-custom-tax-products

# 3. 设置 GB 税率 2.6%、US 2.9%、US-AS 2.34%
'{"tax_custom_id":"23","country_taxs":[{"id":"","type":1,"country_code":"GB","state_code":"","tax":"2.6"},{"id":"","type":1,"country_code":"US","state_code":"","tax":"2.9"},{"id":"","type":2,"country_code":"US","state_code":"AS","tax":2.34}]}' | node scripts/proxy/api-call.js POST /api/skill/tax/save-custom-tax-country-taxs

# 4. 确认关联商品
node scripts/proxy/api-call.js GET "/api/skill/tax/get-custom-tax-products?tax_custom_id=23"

# 5. 确认税率配置
node scripts/proxy/api-call.js GET "/api/skill/tax/get-custom-tax-country-taxs?tax_custom_id=23"
```

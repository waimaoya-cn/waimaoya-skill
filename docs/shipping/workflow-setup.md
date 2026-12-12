# 物流配送方案工作流

> 别名：设置运费、设置快递、设置配送

## 概念

物流体系分两层：

```
物流方案 (Shipping)
├── 配送区域 (Zone) 1  →  覆盖国家A + 运费规则
├── 配送区域 (Zone) 2  →  覆盖国家B + 运费规则
└── 配送区域 (Zone) 3  →  覆盖其他国家（兜底）
```

- **物流方案**：相当于某个快递公司的某项快递服务（如 "DHL 空运"、"EMS 小包"）。
- **配送区域（Zone）**：不同国家/地区的运费计算方式不同，每个 Zone 覆盖一组国家+省份，内含运费计算公式。

## ⚠️ 铁律

1. **二段式提交**：先检查 → 告知结果 → 用户确认 `执行` 后才真正操作。
2. **一个 `国家+省` 只能出现在一个 Zone 中**，不可跨 Zone 重复。
3. **免运费时 `type` 强制用 `3`（按数量）**，`is_free_shipping=1`。
4. **区间为左闭右开**：`start <= 值 < end`。
5. **最后一个区间**用极大值表示「以上」（如 `end: 99999999`）。
6. **创建 Zone 前必须调 [已占用国家列表](./zone-countries.md)** 排除冲突。

## 工作流

### Phase 1：确定物流方案 ID 和已有数据

1. 用户是否提供了 `物流方案ID`？
   - **是**：记下 `shipping_id`。调 [详情接口](./shipping-info.md) 验证存在性，同时拿到 `zones[]`（用于 Phase 2 的 2.4 冲突检查）。不存在 → 强制提示用户重新提交。
   - **否**：需物流方案名称。用户提供了则直接用；未提供 → AI 根据配送方案覆盖的国家/运费类型自动生成（如 "US-GB-CN Shipping"），不超过 30 字符。此时 `shipping_id = null`（Phase 3 才创建）。
     - 新建的物流方案必然没有配送方案，Phase 2 无需调 [已占用国家列表](./zone-countries.md)，仅做内部重复检查。
     - `name.text`：英文/拼音（≤30 字符）。
     - `name.lang_params`：如果合适填入中文名 `{"cn":"<中文名>"}`。
     - `priority`：默认 `1`（用户可指定）。
     - `status`：默认 `1`（开启）。

### Phase 2：检查与验证（不执行 API 操作）

> **只做检查，不执行任何创建/删除/更新操作。**

#### 2.1 解析用户提交的配送方案

将自然语言转为结构化数据前，先处理推导：

1. **国家/省 → 代码映射**：调 [国家与省份列表](../shop-info/country_list.md) 查找映射。
   - "美国" → `US`，"英国" → `GB`，"中国" → `CN`。
   - "山东省" → `SD`，"广东省" → `GD`，以此类推。
   - 映射失败 → **拒绝，提示用户更正**。
2. **Zone name 生成**：用户提供了则直接用；未提供 → AI 根据国家代码拼合（≤30 字符）。
   - 单个国家选全国：`name = "<国家代码>"`（如 `AU`）。
   - 多个国家或指定省份：`name = "<代码1>-<代码2>-<代码3>(<省份>)"`（如 `US-GB-CN(SD)`）。
   - 兜底 `"*"`：`name = "其他国家"`。
   - 结合运费类型可加后缀示意（如 `US-GB Weight`、`EU Price`）。
3. **免运费推导**：用户说"免运费"但未指定 type → 自动设为 `type=3`，`is_free_shipping=1`。
4. **区间开口**：用户只说 ">5000g"、"100以上" 而未提供 end 值 → 自动补极大值（重量 `99999999`，价格 `99999999`，数量 `999999`）。
5. **`"*"` 兜底**：用户说 "其他国家"、"其余地区" → 解析为 `country: "*"`, `province: []`。
6. **物流方案名称**（仅新建时）：用户只给中文名 → `name.text` 用拼音，`lang_params.cn` 放中文。如"DHL空运" → `name.text: "DHL Air"`，`lang_params: {"cn":"DHL空运"}`。若用户未提供任何名称 → 停止追问。

#### 2.2 是否强制覆盖？

- 用户明确说「强制覆盖以前的配送方案」→ 标记 `forceOverwrite = true`。
- 否则 → 标记 `forceOverwrite = false`。
- **特殊情况**：用户未提供 `shipping_id`（新建物流方案）→ `forceOverwrite = false` 无意义，跳过 2.3 和 2.4 规则 A/C，仅执行 2.4 规则 B（兜底检查）和 规则 D（内部重复检查）。

#### 2.3 获取已占用国家列表

> 仅当 `shipping_id != null` 时才执行此步。新建物流方案必然没有配送方案，已占用列表为空，无需调用。

调 [已占用国家列表](./zone-countries.md)，传入 `shipping_id`：

```bash
node scripts/proxy/api-call.js GET "/api/skill/shipping/get-shipping-selected-country-and-provinces?shipping_id=<shipping_id>"
```

得到 `selectedCountryAndProvinces[]`。

#### 2.4 冲突检查

> 仅当 `shipping_id != null` 时才执行规则 A/C。规则 B/D 始终检查。

遍历用户提交的每个 Zone，检查其 `countries`：

**规则 A：province 级别匹配**（需 `shipping_id != null`）

- 已占用 `{country: "AU", province: []}` → 澳大利亚全部省份已占用，新 Zone 中任何 `country: "AU"` 都冲突。
- 已占用 `{country: "CN", province: ["SD"]}` → 仅山东已占用。新 Zone 中 `{country: "CN", province: ["BJ"]}` 不冲突；`{country: "CN", province: ["SD"]}` 冲突。
- 用户 Zone 中 `province: []`（选全国）→ 该国家必须完全未被占用才通过。

**规则 B：`"*"` 兜底特殊处理**（始终检查）

- `country: "*"` 表示「其他国家」，不与已占用的具体国家冲突。
- 但用户多个 Zone 中**只能有一个** `"*"`，出现两个 `"*"` → **拒绝，提示重复兜底**。

**规则 C：`forceOverwrite` 影响**（需 `shipping_id != null`）

- `forceOverwrite = false`：与已占用冲突 → **拒绝，提示用户去掉冲突国家**。
- `forceOverwrite = true`：与已占用冲突 → **通过**（Phase 3 会先清空旧 Zone，冲突自动消除）。

**规则 D：用户内部重复**（始终检查）

- 同一个 `(country, province)` 出现在用户提交的不同 Zone 中 → **拒绝，提示重复**。
- `(country, province)` 的组合唯一性始终强制（不受 `forceOverwrite` 影响）。

#### 2.5 汇总检查结果

分类输出：

| 类型 | 示例 | 处理 |
|------|------|------|
| ✅ 通过 | 国家/省未被占用 | 可执行 |
| ❌ 冲突（已占用） | 中国+山东省已被 Zone A 占用 | 用户需修改后重新提交 |
| ❌ 重复（内部） | 美国出现在 Zone 1 和 Zone 2 | 用户需修改后重新提交 |
| ❌ 重复兜底 | 两个 Zone 都用了"其他国家" | 用户需删除一个 |

**任何 ❌ 存在 → 强制提示用户重新提交，拒绝执行。**
**全部 ✅ → 输出确认清单，告知用户回复 `执行` 后进入 Phase 3。**

### Phase 3：执行（用户回复 `执行` 后）

#### 3.1 新建物流方案（如 Phase 1 未提供 ID）

调 [创建接口](./shipping-create.md)，获得 `shipping_id`。

#### 3.2 清空旧 Zone（仅 `forceOverwrite = true`）

> Phase 1 已验证 `shipping_id` 存在并拿到了 `zones[]`，此处直接使用。

1. 遍历 Phase 1 拿到的 `zones[].id`，逐个调 [删除接口](./zone-delete.md)：

```bash
'{"id":<zone_id>}' | node scripts/proxy/api-call.js POST /api/skill/shipping/shipping-delete-zone
```

2. 删除完成后，调 [详情接口](./shipping-info.md) 确认 `zones` 为空。

#### 3.3 创建配送区域

按用户提交的顺序，逐个调 [创建 Zone 接口](./zone-create.md)：

```bash
node scripts/proxy/api-call.js POST /api/skill/shipping/shipping-create-zone '<BODY>'
```

**每个 Zone 的 body 构造规则：**

- `shipping_id`：Phase 1 确定的物流方案 ID。
- `type`：用户指定的计费类型。
- `countries`：用户指定的国家/省份。
- 不用的计费数组传空数组 `[]`。
- `qty_based_shipping_rates` 每个 Zone 都传（默认值或实际值）。
- **兜底 Zone**：`country: "*"` 表示「其他国家」。

#### 3.4 验证结果

调 [详情接口](./shipping-info.md)，确认 `zones[]` 数量与提交一致。

---

## 用户提交示例

### 文字描述

```
物流方案ID: 51  (可选，不提供则新建)
物流方案名称: DHL空运  (可选，不提供则由AI自动生成)

# 配送方案1：
匹配的国家：美国，英国，中国的山东省
运费计算类型：按照重量
重量区间：0-1000g，运费："3.96"
重量区间：1000g-5000g，运费为："{weight} * 455 / 1000 + 24"
重量区间：5000g以上，运费："80.01"

# 配送方案2：
匹配的国家：其他
运费计算类型：按照价格
价格区间：0-50，运费："3.96"
价格区间：50-100，运费为："{price} * 455 / 100 + 14"
价格区间：100以上，运费："49.01"

# 配送方案3：
匹配的国家：澳大利亚
免运费

# 配送方案4：
匹配的国家：法国
运费计算类型：按照个数
首件运费：2
第二件开始每件增加的运费：4
满5件免运费
```

### 对应的 POST Body（逐一提交到 `shipping-create-zone`）

> 假定 `shipping_id=51`，国家代码已通过 [国家与省份列表](../shop-info/country_list.md) 完成映射。

**配送方案 1 — type=1 按重量，覆盖 美国+英国+中国山东**

```json
{
    "shipping_id": 51,
    "name": "US-GB-CN(SD)",
    "type": 1,
    "countries": [
        {"country": "US", "province": []},
        {"country": "GB", "province": []},
        {"country": "CN", "province": ["SD"]}
    ],
    "weight_based_shipping_rates": [
        {"start": 0, "end": 1000, "amount": "3.96"},
        {"start": 1000, "end": 5000, "amount": "{weight} * 455 / 1000 + 24"},
        {"start": 5000, "end": 99999999, "amount": "80.01"}
    ],
    "price_based_shipping_rates": [],
    "qty_based_shipping_rates": {
        "is_free_shipping": 2,
        "fist_item": 0,
        "each_additional_item": 0,
        "is_over_qty_free_shipping": 2,
        "over_qty": 0
    }
}
```

**配送方案 2 — type=2 按价格，兜底「其他国家」**

```json
{
    "shipping_id": 51,
    "name": "其他国家",
    "type": 2,
    "countries": [
        {"country": "*", "province": []}
    ],
    "weight_based_shipping_rates": [],
    "price_based_shipping_rates": [
        {"start": 0, "end": 50, "amount": "3.96"},
        {"start": 50, "end": 100, "amount": "{price} * 455 / 100 + 14"},
        {"start": 100, "end": 99999999, "amount": "49.01"}
    ],
    "qty_based_shipping_rates": {
        "is_free_shipping": 2,
        "fist_item": 0,
        "each_additional_item": 0,
        "is_over_qty_free_shipping": 2,
        "over_qty": 0
    }
}
```

**配送方案 3 — type=3 按数量，澳大利亚免运费**

```json
{
    "shipping_id": 51,
    "name": "澳大利亚",
    "type": 3,
    "countries": [
        {"country": "AU", "province": []}
    ],
    "weight_based_shipping_rates": [],
    "price_based_shipping_rates": [],
    "qty_based_shipping_rates": {
        "is_free_shipping": 1,
        "fist_item": 0,
        "each_additional_item": 0,
        "is_over_qty_free_shipping": 2,
        "over_qty": 0
    }
}
```

**配送方案 4 — type=3 按数量，法国首件+续件+满5免邮**

```json
{
    "shipping_id": 51,
    "name": "法国",
    "type": 3,
    "countries": [
        {"country": "FR", "province": []}
    ],
    "weight_based_shipping_rates": [],
    "price_based_shipping_rates": [],
    "qty_based_shipping_rates": {
        "is_free_shipping": 2,
        "fist_item": 2,
        "each_additional_item": 4,
        "is_over_qty_free_shipping": 1,
        "over_qty": 5
    }
}
```

## 相关 API

| 操作 | API | 文档 |
|------|-----|------|
| 物流方案列表 | `GET /api/skill/shipping/get-shipping-list` | [shipping-list.md](./shipping-list.md) |
| 创建物流方案 | `POST /api/skill/shipping/create-shipping` | [shipping-create.md](./shipping-create.md) |
| 更新物流方案 | `POST /api/skill/shipping/update-shipping` | [shipping-update.md](./shipping-update.md) |
| 物流方案详情 | `GET /api/skill/shipping/get-shipping-info` | [shipping-info.md](./shipping-info.md) |
| 创建配送区域 | `POST /api/skill/shipping/shipping-create-zone` | [zone-create.md](./zone-create.md) |
| 更新配送区域 | `POST /api/skill/shipping/shipping-update-zone` | [zone-update.md](./zone-update.md) |
| 删除配送区域 | `POST /api/skill/shipping/shipping-delete-zone` | [zone-delete.md](./zone-delete.md) |
| 已占用国家列表 | `GET /api/skill/shipping/get-shipping-selected-country-and-provinces` | [zone-countries.md](./zone-countries.md) |

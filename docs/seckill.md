# 限时促销 (Seckill)

> 子文档目录：`docs/seckill/`。
> 插件：Addons seckill — 限时促销**是 WaiMaoYa 的营销插件：在限定时间段内把商品价格切换为特价，制造稀缺感和紧迫感，刺激用户下单；活动结束后价格自动恢复原价。


## 插件定位

**限时促销**是 WaiMaoYa 的营销插件：在限定时间段内把商品价格切换为特价，制造稀缺感和紧迫感，刺激用户下单；活动结束后价格自动恢复原价。

核心价值：**用一个价格切换机制，把"低价促销"变成可定时、可管控的运营动作**，无需人工逐商品改价。

## 一、API 全景图（8 个接口 + 1 个字段参考文档的逻辑关系）

限时促销的 8 个接口按业务职责分为 3 组，构成完整闭环：

```
┌──────────────────────── 活动管理组（主流程） ────────────────────────┐
│                                                                      │
│   [限时促销-列表] ──→ [限时促销-详细] ──→ [限时促销-保存] ──→ [停止活动]  │
│   GET list           GET info          POST save       POST end-seckill│
│   (筛选/分页)         (活动+商品数据)    (新增/更新)      (手动结束)      │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
                                ↑
                                │ 保存前需准备商品数据（两组辅助接口）
┌──────────────────────── 商品选择辅助组 ──────────────────────────────┐
│                                                                      │
│   路径A（指定专辑 product_type=2）:                                  │
│   [已勾选商品专辑] → [得到专辑下的商品列表] → [得到商品列表]             │
│   get-selected-collection-ids → get-selected-collection-product-ids →│
│                                    get-product-list                  │
│                                                                      │
│   路径B（指定商品 product_type=3）:                                  │
│   [已勾选商品] → [得到商品列表]                                        │
│   get-selected-product-ids → get-product-list                        │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
                                ↓
┌──────────────────────── 参考文档组 ──────────────────────────────────┐
│   [限时促销-字段说明]：全字段深度说明（联动关系/配色默认值/构造5步法）       │
└──────────────────────────────────────────────────────────────────────┘
```

## 二、活动生命周期（状态机）

限时促销活动贯穿 3 个状态，由**任务脚本（5 分钟检测一次）**驱动状态流转：

```
[创建/保存] → 未开始 →(脚本检测到到达 begin_at)→ 进行中 →(脚本检测到到达 end_at / 手动停止)→ 已结束
```

| 状态 | 触发条件 | 系统动作 |
|------|------|------|
| 未开始 | 活动保存后，未到 begin_at | 商品保持原价 |
| 进行中 | 脚本检测到到达 begin_at | ① 保存商品原售价（用于结束还原）② 将特价写入商品 price 字段 ③ 状态改为已开启 ④ 刷新系统缓存 ⑤ 刷新 CF 缓存 |
| 已结束 | 脚本检测到到达 end_at，或调用 [停止活动](./seckill/end-task.md) 手动结束 | ① 将原售价写回商品 price 字段 ② 状态改为已关闭 ③ 刷新系统缓存 ④ 刷新 CF 缓存 |

**必须理解的 3 个关键点**：

1. **时间有延迟**：脚本 5 分钟检测一次，活动开始/结束理论上最大延迟 5 分钟。开始/结束时间建议避开流量高峰，避免 CF 缓存刷新瞬间带来的价格不一致。
2. **缓存自动刷新**：状态切换时系统自动刷新系统缓存和 CF 缓存，保证前台价格一致；若未刷新，前台可能仍显示 CF 缓存的旧价格。
3. **订单价格已锁定**：活动期间创建但未支付的订单，已保存促销价格数据，活动结束后仍可按促销价支付（不会因活动结束而失效）。

## 三、促销类型（seckill_type）与折扣值

`seckill_type` 决定 `discount_value` 的语义，**3 选 1，创建后不可切换**：

| seckill_type | 名称 | discount_value 含义 | 示例 |
|------|------|------|------|
| 1 | 固定折扣 | 折扣百分比 | `10` = 打 9 折（10% off） |
| 2 | 固定减价 | 减价金额 | `10` = 减 $10 |
| 3 | 固定价格 | 直接指定促销价 | `62` = 卖 $62 |

> 每个商品的变体（variant）独立设置 `discount_value`，最终促销价（special_price）由后端根据 `discount_value` 和商品划线价（compare_at_price）自动计算，无需提交促销价字段。

## 四、使用流程（API 调用顺序）

### 第一步：查询活动列表

调用 [限时促销-列表](./seckill/list.md)（GET），支持按名称、状态（seckill_status）、促销类型（seckill_type）筛选，分页返回活动基础信息和页面装修配置。

- 目的：查看已有活动、定位要编辑/停止的活动，取 `id`。
- 返回不含商品明细，商品数据需走详细接口。

### 第二步：获取活动详情

调用 [限时促销-详细](./seckill/info.md)（GET），返回 `seckill`（活动配置）+ `products`（商品数组，含每个变体的促销数据 discount_value/special_price/stock 等）。

- 目的：编辑前获取完整数据（含 product_variants），在基础上修改；或查看活动已关联的商品。

### 第三步：准备商品数据（保存前必须，两条路径）

**重要限制**：`product_type` **没有"全部商品"选项**（只有 2=商品专辑、3=指定商品），因为每个商品/变体必须单独设置秒杀价格。且**没有划线价（compare_at_price）的商品无法参与促销**，需丢弃。

**路径 A：指定专辑（product_type=2）**

```
1. 专辑弹窗数据源：[商品专辑-列表](./collections/list.md)
2. 查专辑冲突：[限时促销-已勾选商品专辑]（get-selected-collection-ids）
   POST 参数：begin_at / end_at / is_long_time / collection_ids / id
   返回已参加其他活动（时间重叠）的专辑id，这些专辑不可选
3. 得专辑下商品：[限时促销-得到专辑下的商品列表]（get-selected-collection-product-ids）
   POST 参数：同上的活动时间 + collection_ids
   返回商品 ids 数组（后端已剔除其他活动占用的商品；无划线价商品需前端剔除）
4. 得商品数据：[限时促销-得到商品列表]（get-product-list）
   POST 参数：product_ids
   返回商品数据（含变体 shortVariants），渲染编辑表格
```

**路径 B：指定商品（product_type=3）**

```
1. 商品弹窗数据源：[商品-列表](./products/api/product-list.md)（不显示规格行，直接勾选商品）
2. 查商品冲突：[限时促销-已勾选商品]（get-selected-product-ids）
   POST 参数：活动时间 + product_ids + id
   返回已参加其他活动（时间重叠）的商品id，这些商品不可选
3. 汇总 ids：勾选商品id + 编辑页已有商品id 合并为一个数组
4. 得商品数据：[限时促销-得到商品列表]（get-product-list）
   POST 参数：product_ids（汇总后的数组）
   返回商品数据（仅取数，不做核对），渲染编辑表格
```

**表格渲染 3 条规则**：
1. 无划线价（compare_at_price）的商品行丢弃；
2. 弹窗汇总的数据不覆盖表格中已存在且用户已编辑的数据；
3. 表格不分页，最多显示 200 个商品（超出不显示）；前台详情页商品无限加载。

### 页面装修配色的处理（创建/保存前，重要）

**规则：创建/保存限时促销时，如果用户没有指定具体颜色（`*_color_type=1` 默认，或未给 `*_color_value`），必须先读取「模版装修主体配置」，再按主体色计算颜色填入，禁止凭空编造颜色。**

```bash
# 1. 读取主题主体配置并自动计算配色（自动取当前启用模板 is_default=1）
node scripts/marketing/theme-colors.js
#    可选：--theme-id=1067 指定模板；--scheme=dark 指定配色方案

# 2. 将输出 JSON 的 seckill 字段填入 save 请求体
#    （banner_text_color_value / sale_bar_color_value /
#      product_detail_color_value / product_detail_sale_bar_color_value）
```

- 计算后建议将对应 `*_color_type` 设为 `2`（自定义）并携带计算出的 `*_color_value`；不设置时系统使用插件默认值（与主题无关）。
- 主体色来源：主题 `config/settings_data.json` 的 `color_schemes[default_color_scheme]`。
- 颜色计算规则详见 [限时促销-字段说明](./seckill/field.md) 的「配色自动生成规则」章节。


### 第四步：保存活动

调用 [限时促销-保存](./seckill/save.md)（POST），携带完整请求体：

- **活动基本信息**：name、begin_at/end_at、is_long_time、seckill_type、product_type、product_value、product_sort。
- **促销明细**：product_variants 数组（每个变体一个元素：product_id/variant_id/discount_value/default_sale_count/stock_type/stock_qty_count）。促销价无需提交，由后端根据 discount_value 和商品划线价自动计算。
- **页面装修**（Step2）：落地页（banner_image/banner_text_*/sale_bar_*）+ 详情页（product_detail_*）两套配置。
- 更新时携带 `id`；创建时不带。

### 第五步：活动运行与停止

- **自动运行**：脚本 5 分钟检测，到达 begin_at 自动开启（价格切换 + 缓存刷新），到达 end_at 自动结束（价格还原 + 缓存刷新）。
- **手动停止**：调用 [限时促销-停止活动](./seckill/end-task.md)（POST，参数仅 `id`），立即结束活动并还原价格。

## 五、前台展示

1. **限时促销详情页**：展示活动 banner、促销文案、倒计时（长期有效则无倒计时）、销售进度条、商品列表（无限加载）。
2. **商品详情页**：源代码中嵌入促销信息（价格、倒计时、进度条），前端直接从源代码获取，无需 API。

### 销量比例计算

- 前台进度条 = 已售（默认销量 default_sale_count + 实际销量）与库存的比例。
- 库存来源二选一：`stock_type=1` 用商品本身库存；`stock_type=2` 用自定义库存数量 stock_qty_count。
- 不追踪库存的商品：前端自行生成库存总数逻辑（如已售 0-10 → 库存 100；10-30 → 140；30-50 → 190）。
- 比例达 100% 但仍有销量时，显示 98%。

## 六、接口清单

**活动管理组**：
1. [限时促销-列表](./seckill/list.md) — GET `list`，分页 + name/seckill_status/seckill_type 筛选
2. [限时促销-详细](./seckill/info.md) — GET `info`，活动 + 商品 + 变体促销数据
3. [限时促销-保存](./seckill/save.md) — POST `save`，新增/更新活动
4. [限时促销-停止活动](./seckill/end-task.md) — POST `end-seckill`，手动结束活动

**商品选择辅助组**：
5. [限时促销-已勾选商品](./seckill/get-selected-product-ids.md) — POST，查商品活动冲突
6. [限时促销-已勾选商品专辑](./seckill/get-selected-collection-ids.md) — POST，查专辑活动冲突
7. [限时促销-得到商品列表](./seckill/get-product-list.md) — POST，商品 ids → 商品数据
8. [限时促销-得到专辑下的商品列表](./seckill/get-selected-collection-product-ids.md) — POST，专辑 id → 商品 ids

**参考文档**：
9. [限时促销-字段说明](./seckill/field.md) — 全字段深度说明（联动关系/配色默认值/构造 5 步法）

## 七、注意事项汇总

1. `product_type` 没有 1（全部商品）：每个商品需单独设置秒杀价格，只支持 2（专辑）、3（指定商品）。
2. 无划线价商品不能参加（compare_at_price 为空时无法做促销，需丢弃）。
3. 活动冲突：一个商品/专辑同时只能参与一个时间不重叠的限时促销，通过已勾选商品/专辑接口查询。
4. 编辑限制：`begin_at`、`seckill_type` 编辑时不可修改。
5. 时间与缓存：活动由脚本（5 分钟）驱动开始/结束，状态切换时刷新系统 + CF 缓存；开始/结束时间建议避开流量高峰。
6. 多语言：文案字段语言 key 通过 [店铺支持的多语言列表](./shop-info/languages.md) 获取。


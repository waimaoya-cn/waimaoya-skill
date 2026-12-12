# 满减活动 (Rebate)

> 子文档目录：`docs/rebate/`。
> 插件：Addons Rebate — 订单达到金额/件数门槛自动减免金额或折扣。

## 概念

5 种满减类型（types 接口获取 code）：1 满额减元 / 2 满M件N折 / 3 第M件N折 / 4 满件减元 / 5 满额打折。

## 核心要点

1. **rules 字段名与 rebate_type 强耦合**（最重要）：1/5 用 `buy_amount`，2/3 用 `buy_count`（或 `position`）+ `discount_off`，4 用 `buy_count` + `discount_amount`——混用会报错，完整映射见 [field](./rebate/field.md) 第二章。
2. **弹窗联动**：进行中的活动（list 搜索 rebate_status=2）可被弹窗公告 campaign_rebate 类型通过 rebate_id 关联；list 的 rebate_status 与返回字段 campaign_status 对应（1未开始/2进行中/3已结束）。
3. **没有删除接口**：活动只能结束（end-rebate），结束后不可恢复；如需继续用原配置用 copy 复制新活动。

## 创建时的颜色处理（重要）

**规则：创建/更新满减活动时，如果用户没有指定具体颜色（`*_color_type=1` 默认，或未给 `*_color_value`），必须先读取「模版装修主体配置」，再按主体色计算颜色填入，禁止凭空编造颜色。**

执行步骤：

```bash
# 1. 读取主题主体配置并自动计算配色（自动取当前启用模板 is_default=1）
node scripts/marketing/theme-colors.js
#    可选：--theme-id=1067 指定模板；--scheme=dark 指定配色方案

# 2. 将输出 JSON 的 rebate 字段填入 create/update 请求体
#    （banner_text_color_value / global_banner_color_value / product_detail_color_value）
```

- 计算后建议将对应 `*_color_type` 设为 `2`（自定义）并携带计算出的 `*_color_value`；不设置时系统使用插件默认值（与主题无关）。
- 主体色来源：主题 `config/settings_data.json` 的 `color_schemes[default_color_scheme]`。
- 颜色计算规则详见 [满减活动-字段说明](./rebate/field.md) 的「配色自动生成规则」章节。


## 使用流程

```
类型：types（获取5种类型code）
创建：create（name+begin_at+is_long_time+rebate_type+rebate_content.rules+product_type+product_value+product_sort）
管理：list（分页/状态/类型/名称搜索）→ info（完整详情）
更新：info → 全量 update（携带id）
复制：copy（id+new_name+new_is_long_time，生成新活动）
结束：end-rebate（id，不可逆）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 类型 | `/api/skill/addons-rebate/rebate-types` | GET | [types](./rebate/types.md) |
| 列表 | `/api/skill/addons-rebate/list` | GET | [list](./rebate/list.md) |
| 详细 | `/api/skill/addons-rebate/info` | GET | [info](./rebate/info.md) |
| 字段说明 | （参考文档，非接口） | — | [field](./rebate/field.md) |
| 创建 | `/api/skill/addons-rebate/create` | POST | [create](./rebate/create.md) |
| 更新 | `/api/skill/addons-rebate/update` | POST | [update](./rebate/update.md) |
| 复制 | `/api/skill/addons-rebate/copy` | POST | [copy](./rebate/copy.md) |
| 结束活动 | `/api/skill/addons-rebate/end-rebate` | POST | [end](./rebate/end.md) |

## 注意事项

1. rules 数组 1~6 条；rebate_type 1/4 的 not_has_top（上不封顶）仅后台 UI 开启时强制保留第一条规则，API 提交多条会原样保存。
2. `product_value` 与 product_type 联动（2=专辑id数组，3=商品id数组，1=空数组）。
3. is_long_time=1 长期有效时 end_at 传 0 或 null。
4. 创建时段/范围冲突报 `106401007`（该时段已存在其他范围的活动）。
5. 结束活动后停止优惠；被弹窗关联的活动结束后弹窗优惠失效，需同步调整弹窗。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

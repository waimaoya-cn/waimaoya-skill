# 弹窗公告 (Popup)

> 子文档目录：`docs/popup/`。
> 插件：Addons Popup — 用户访问前台商城时按商家配置弹出互动弹窗。

## 概念

弹窗公告在用户访问前台时按触发条件弹出（订阅/挽留/促销等），共 10 种类型：

- 订阅弹窗 3 种（subscribe_1/2/3）：引导订阅邮件/新闻资讯
- 顾客挽留（hold_customer）/ 购物车挽留（hold_cart）：PC 端鼠标滑出页面时弹出
- 限时促销（limit_sale）/ 假期折扣（holiday_discount）/ 营销活动（campaign_marketing）/ 折扣活动（campaign_discount）
- 满减活动（campaign_rebate）：需关联进行中的满减活动（rebate_id）

## 核心概念

1. **三个复杂字段**：`diy_style`（样式，10 种类型结构不同）、`trigger_condition`（触发条件，全类型通用）、`target_customer`（顾客范围，全类型通用）→ 构造前必读 [字段说明](./popup/field.md)。
2. **停止条件**（trigger_condition.stop）：满足后该浏览器**永久不再弹出**——弹出x次 / 关闭后 / 参与活动后。
3. **满减弹窗**（campaign_rebate）必填 `rebate_id`（进行中的满减活动 ID）。

## 使用流程

```
类型：types（获取全部类型code）
创建：list/info 取同类型模板 → 修改 → create（type+status+name+diy_style+trigger_condition+target_customer+active_begin）
管理：list / info / change-status（开/关）/ copy（复制副本）
更新：info → 全量 update（携带id）
关联查询：get-by-rebate-id（按满减活动ID查弹窗）
删除：delete（批量，不可逆）
```

## 创建时的颜色处理（重要）

**规则：创建/更新弹窗时，如果用户没有指定具体颜色（未给 `diy_style` 中的颜色值），必须先读取「模版装修主体配置」，再按主体色计算颜色填入，禁止凭空编造颜色。**

执行步骤：

```bash
# 1. 读取主题主体配置并自动计算配色（自动取当前启用模板 is_default=1）
node scripts/marketing/theme-colors.js
#    可选：--theme-id=1067 指定模板；--scheme=dark 指定配色方案

# 2. 将输出 JSON 的 popup 字段映射到 diy_style（global.bg_color 等），再调用 create/update
```

- 脚本输出 `popup` 对象：`global_bg_color`（遮罩层）、`button_background`、`button_text`、`text_color`、`border_color`；不同弹窗类型的 `diy_style` 在此基础上扩展（如 before/after 区域按钮、输入框、文案颜色均用主体色派生）。
- 主体色来源：主题 `config/settings_data.json` 的 `color_schemes[default_color_scheme]`（`button`=品牌主色、`background`=背景、`text`/`subtext`=文字、`price_sale`=促销色、`border`=边框）。
- 颜色计算规则详见 [弹窗公告-字段说明](./popup/field.md) 的「配色自动生成规则」章节。


## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-popup/list` | GET | [list](./popup/list.md) |
| 详细 | `/api/skill/addons-popup/info` | GET | [info](./popup/info.md) |
| 字段说明 | （参考文档，非接口） | — | [field](./popup/field.md) |
| 创建 | `/api/skill/addons-popup/create` | POST | [create](./popup/create.md) |
| 更新 | `/api/skill/addons-popup/update` | POST | [update](./popup/update.md) |
| 删除 | `/api/skill/addons-popup/delete` | POST | [delete](./popup/delete.md) |
| 类型列表 | `/api/skill/addons-popup/get-types` | GET | [types](./popup/types.md) |
| 更改状态 | `/api/skill/addons-popup/change-status` | POST | [change-status](./popup/change-status.md) |
| 复制 | `/api/skill/addons-popup/copy` | POST | [copy](./popup/copy.md) |
| 得到满减活动详情 | `/api/skill/addons-popup/get-by-rebate-id` | GET | [get-rebate-info](./popup/get-rebate-info.md) |

## 注意事项

1. **创建/更新的最稳路径**：先用 list/info 拿到同类型弹窗完整数据作模板，只改需要的地方再提交（10 种类型 diy_style 结构不同，切勿凭空构造）。
2. **update 是全量更新**：所有字段整体提交，漏传字段会丢配置。
3. `rebate_id`：非满减类型也建议传 0；满减类型必填进行中活动 ID（通过 [满减活动-列表](./rebate/list.md) rebate_status=2 获取）。
4. `active_end` 长期有效传 0；`manual_control` 固定 1。
5. 错误码：105001001（id空）/ 105001002（保存失败）/ 105001003（ids非法）/ 105001004（删除失败）/ 105001005（改状态失败）/ 105001006（复制失败）。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

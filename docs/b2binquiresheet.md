> **B2B 智能建站默认启用配置（v6.56）**：状态开启(1)、商品详情页不展示(2)、商品专辑页不展示(2)、询盘模式=弹窗(1)、显示位置=左(2)；由 `scripts/builder/apply-b2b-plugins.js` 在 B2B 建站时自动应用并回读断言；用户已自定义时尊重用户设置。

# B2B 询价表 (B2B Inquire Sheet)

> 子文档目录：`docs/b2binquiresheet/`。
> 模块：Addons B2BInquireSheet — B2B 独立站前台「询盘单」（询价清单）展示配置。
> 🔴 **B2B 店铺专属插件**：既是插件、又仅 B2B 店铺可用。
> - B2C 店铺调用 → `code 10000025`（店铺类型不支持）→ 立即停止
> - B2B 店铺但未购买/开通此插件 → `code 10000014`（插件无权限）→ 立即停止
> 两种情况均须停止并把原因反馈客户（见 SKILL.md 铁律 #6）。

## 概念

顾客可在 B2B 前台把多个商品加入「询盘单」后统一发起询价。本插件配置该询盘单入口在前台的展示方式：是否显示、显示在哪些页面、位置、以及提交表单是弹窗还是跳转。

## 使用流程

```
get（拿当前配置底本）→ 修改字段 → set 保存
```

> ⚠️ **全量覆盖 + 漏传静默重置**：set 是全量覆盖，**漏传任何字段不会报错，而是把该字段静默重置为默认值（造成配置丢失）**。实测：只传 `status` 会导致 `show_in_collection`、`show_in_product` 被重置为 `2`、`position` 被重置。**默认值：`status`/`show_in_collection`/`show_in_product`/`position` 缺省为 `2`，`form_show_type` 缺省为 `1`（可能导致插件被意外关闭）**。因此**必须先 `get` 拿到完整 5 字段作为底本，只改需要的字段，再把完整 5 字段一起 `set`**。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-b2binquiresheet/get` | GET | [config-get](./b2binquiresheet/config-get.md) |
| 保存配置 | `/api/skill/addons-b2binquiresheet/set` | POST | [config-set](./b2binquiresheet/config-set.md) |

## 字段速查

- `status`：插件开关 — `1` 开启 / `2` 关闭
- `show_in_collection`：商品专辑页展示侧栏询盘单 — `1` 开启 / `2` 关闭
- `show_in_product`：商品详情页展示侧栏询盘单 — `1` 开启 / `2` 关闭
- `position`：显示位置 — `1` 左上 / `2` 左 / `3` 左下 / `4` 右上 / `5` 右 / `6` 右下
- `form_show_type`：询盘模式 — `1` 弹窗 / `2` 跳转（独立页面）

## 注意事项

1. **先 get 再 set（硬性要求）**：set 全量覆盖，漏传字段会被**静默重置为默认值（不报错）**，必须把完整 5 字段一起提交。
2. `show_in_collection` / `show_in_product` 分别控制专辑页、详情页的侧栏询盘单展示。
3. `form_show_type = 1` 表单弹窗展示；`= 2` 跳转到独立页面。
4. B2C 店铺调用返回 `code 10000025` → 立即停止，告知客户此为 B2B 功能。
5. B2B 店铺未购此插件返回 `code 10000014` → 立即停止，告知客户购买/开通插件。

## 相关模块

- **本插件只管前台展示配置**（询盘单入口长什么样、放哪里）。顾客通过询盘单提交后，**后台询盘记录的查看/管理在 [B2B 询盘](./shopb2b.md)**（列表/详细/处理状态/回收站）。

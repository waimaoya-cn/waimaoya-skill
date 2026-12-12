# B2C 商品询盘 (B2C Inquire)

> 子文档目录：`docs/b2cinquire/`。
> 模块：Addons B2CInquire — B2C 独立站顾客商品询盘管理 + 询盘功能配置。
> 🔴 **B2C 店铺专属插件**：既是插件、又仅 B2C 店铺可用。
> - B2B 店铺调用 → `code 10000025`（店铺类型不支持）→ 立即停止
> - B2C 店铺但未购买/开通此插件 → `code 10000014`（插件无权限）→ 立即停止
> 两种情况均须停止并把原因反馈客户（见 SKILL.md 铁律 #6）。

## 概念

顾客在 B2C 前台商品页发起询盘后，后台可查看并管理。本模块分两部分：

- **询盘配置** — 详情页按钮显示（加购/立即购买/询价）+ 询盘表单电话字段行为（`get` / `set` 强配对）
- **询盘管理** — 列表 / 详细 / 保存 / 更改状态 / 软删除 / 恢复（含回收站机制）

### 回收站机制（软删除）

- `is_deleted = 2` → 正常询盘 / `is_deleted = 1` → 回收站
- **软删除** 移入回收站（`2 → 1`），非物理删除，数据仍保留
- **恢复** 移出回收站（`1 → 2`）
- 列表接口 `is_deleted` **选填，缺省 `2`**（正常列表），用于切换正常 / 回收站列表

## 使用流程

```
配置：get（拿底本）→ 改按钮/电话字段 → set 保存
管理：list（is_deleted=2 正常 / 1 回收站）→ info（详情+关联商品+来源）
      → change-status（批量改处理状态）/ save（编辑整条）
      → soft-delete（移入回收站）/ recover（移出回收站）
```

> ⚠️ 配置为**强配对全量覆盖**：4 个字段均必填，先 `get` 拿底本，改动后再 `set`。

## API 一览

### 配置

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-b2cinquire/get` | GET | [config-get](./b2cinquire/config-get.md) |
| 保存配置 | `/api/skill/addons-b2cinquire/set` | POST | [config-set](./b2cinquire/config-set.md) |

### 询盘管理

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 列表 | `/api/skill/addons-b2cinquire/list` | GET | 查询询盘（正常/回收站） | [list](./b2cinquire/list.md) |
| 详细 | `/api/skill/addons-b2cinquire/info` | GET | 单条详情 + 关联商品 + 顾客来源 | [info](./b2cinquire/info.md) |
| 保存 | `/api/skill/addons-b2cinquire/save` | POST | 新增/编辑整条询盘（传 id=更新） | [save](./b2cinquire/save.md) |
| 更改状态 | `/api/skill/addons-b2cinquire/change-status` | POST | 批量改处理状态（1未处理/2已处理） | [change-status](./b2cinquire/change-status.md) |
| 软删除 | `/api/skill/addons-b2cinquire/soft-delete` | POST | 批量移入回收站 | [soft-delete](./b2cinquire/soft-delete.md) |
| 软删除-恢复 | `/api/skill/addons-b2cinquire/recover` | POST | 批量移出回收站 | [recover](./b2cinquire/recover.md) |

## 邮件通知（跨模块关联）

顾客发起询盘后系统会自动发邮件，内容与收件人配置在 **消息通知** 插件：

- 询盘邮件模板：通知插件 → 邮件类型 `type=11`（用户询价邮件），修改 subject/body_html 见 [消息通知](./notice.md)；多语言版见 [邮件模版多语言](./notice/workflow-translate.md)。
- 商家邮箱：通知插件 → 邮件配置的 `merchant_receive_order_email`（见 [邮件配置-保存](./notice/email-config-set.md)）；填写后顾客询盘时商家也会收到邮件。

## 验证码说明

官方功能介绍提到询盘弹窗验证码"可在配置中开启或关闭"，但**本模块配置 API 仅 4 个字段（电话字段 + 3 个按钮显示），不含验证码开关**；用户要求配置验证码时明确说明当前 API 不支持。

## 配置字段速查

- `inquire_phone_status`：询盘表单电话字段 — `1` 必填 / `2` 选填 / `3` 隐藏
- `is_show_add_to_cart`：详情页「加入购物车」按钮 — `1` 显示 / `2` 隐藏
- `is_show_buy_it_now`：详情页「立即购买」按钮 — `1` 显示 / `2` 隐藏
- `is_show_inquire_now`：详情页「询价」按钮 — `1` 显示 / `2` 隐藏

> 纯询盘模式：把 `is_show_add_to_cart` 和 `is_show_buy_it_now` 都设为 `2`，仅保留询价按钮。

## 注意事项

1. **B2C 专属插件**：B2B 店铺调用返回 `code 10000025` → 立即停止；B2C 未购插件返回 `code 10000014` → 立即停止，均告知客户原因。
2. 配置强配对：**先 get 再 set**；4 字段均必填，但按字段更新——未提交字段保持原值（实测确认）。
3. 列表 `is_deleted` **选填，缺省 `2`**：`2` 正常 / `1` 回收站；**多参数查询用 `--query` 文件**（Windows 下 `&` 会被 shell 拆断）。
4. `customer_id = 0` 表示游客（未登录顾客）提交；`product_ids` 元素可能为字符串或整数（视记录新旧）。
5. 仅改处理状态用 [change-status](./b2cinquire/change-status.md)（支持批量）；编辑整条用 [save](./b2cinquire/save.md)。
6. 删除为**软删除**（可恢复），非物理删除；soft-delete ↔ recover 配对。

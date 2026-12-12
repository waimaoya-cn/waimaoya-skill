# B2B 询盘 (ShopB2B Inquire)

> 子文档目录：`docs/shopb2b/`。
> 模块：ShopB2B — B2B 独立站顾客询盘管理 + 询盘功能配置。
> 🔴 **这是 B2B 店铺的内置功能，不是插件。仅 B2B 店铺（`shop_type = 20`）可用。** B2C 店铺调用会返回 `code 10000025`（店铺类型不支持）→ 立即停止，告知用户此为 B2B 专属功能。

## 概念

顾客在 B2B 独立站前台商城发起询盘（询价）后，后台可查看询盘列表并管理。本模块分两部分：

- **询盘配置** — 前台价格显示、询价表单电话字段行为（`get` / `set` 强配对）
- **询盘管理** — 列表 / 详细 / 保存 / 更改状态 / 软删除 / 恢复（含回收站机制）

### 回收站机制（软删除）

- `is_deleted = 2` → 正常询盘 / `is_deleted = 1` → 回收站
- **软删除** 把询盘移入回收站（`2 → 1`），非物理删除，数据仍保留
- **恢复** 把询盘移出回收站（`1 → 2`）
- 列表接口的 `is_deleted` 为**选填**参数（默认 `2` 正常列表；查回收站传 `1`）

## 使用流程

```
配置：get（拿底本）→ 修改 show_price / inquire_phone_status → set 保存
管理：list（is_deleted=2 正常 / 1 回收站）→ info（看详情+来源）
      → change-status（批量改处理状态）/ save（编辑整条）
      → soft-delete（移入回收站）/ recover（移出回收站）
```

> ⚠️ 配置为**强配对全量覆盖**：**漏传字段不报错，而是被静默重置为默认值（实测：只传 `show_price` 会把 `inquire_phone_status` 重置）**。必须先 `get` 拿到完整 `{ show_price, inquire_phone_status }` 作为底本 → 只改需要的字段 → 把两个字段一起 `set`。

## API 一览

### 配置

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/shopb2b/get` | GET | [config-get](./shopb2b/config-get.md) |
| 保存配置 | `/api/skill/shopb2b/set` | POST | [config-set](./shopb2b/config-set.md) |

### 询盘管理

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 列表 | `/api/skill/shopb2b/list` | GET | 查询/搜索询盘（正常/回收站） | [list](./shopb2b/list.md) |
| 详细 | `/api/skill/shopb2b/info` | GET | 单条详情 + 关联商品 + 顾客来源 | [info](./shopb2b/info.md) |
| 保存 | `/api/skill/shopb2b/save` | POST | 新增/编辑整条询盘（传 id=更新） | [save](./shopb2b/save.md) |
| 更改状态 | `/api/skill/shopb2b/change-status` | POST | 批量改处理状态（1 未处理/2 已处理） | [change-status](./shopb2b/change-status.md) |
| 软删除 | `/api/skill/shopb2b/soft-delete` | POST | 批量移入回收站 | [soft-delete](./shopb2b/soft-delete.md) |
| 软删除-恢复 | `/api/skill/shopb2b/recover` | POST | 批量移出回收站 | [recover](./shopb2b/recover.md) |

## 关键字段

- `show_price`：前台是否显示商品价格 — `1` 展示 / `2` 不展示（纯询盘模式）
- `inquire_phone_status`：询价表单电话字段 — `1` 必填 / `2` 选填 / `3` 隐藏
- `status`：询盘处理状态 — `1` 未处理 / `2` 已处理
- `customer_id`：`0` 表示游客（未登录顾客）提交
- `product_ids`：关联商品 ID 数组，空数组=通用询盘（未关联具体商品）

## 注意事项

1. **B2B 专用**：B2C 店铺调用返回 `code 10000025` → 立即停止，告知用户此为 B2B 功能
2. 配置强配对：**先 get 再 set**；set 全量覆盖，**漏传字段不报错而是静默重置**，必须把 `show_price` 与 `inquire_phone_status` 两个字段一起提交
3. 列表 `is_deleted` **必传**：`2` 正常列表 / `1` 回收站列表
4. 仅改处理状态用 [change-status](./shopb2b/change-status.md)（支持批量）；编辑整条用 [save](./shopb2b/save.md)
5. 删除为**软删除**（可恢复），非物理删除；软删除 ↔ 恢复互为配对
6. 时间区间参数成对使用，格式 `YYYY-MM-DD HH:mm:ss`
7. 本模块为**内置功能（非插件）**，预期的业务码为 `code 10000025`（非 B2B 店铺）；若罕见返回 `code 10000014` 按 SKILL.md 铁律 #6 处理（立即停止并反馈客户）

## 相关模块

- **前台「询盘单」入口的展示配置**（是否显示、位置、弹窗/跳转）在 [B2B 询价表](./b2binquiresheet.md)。本模块管理的是顾客提交后的**后台询盘记录**；两者为同一 B2B 询盘功能的后台↔前台两半。

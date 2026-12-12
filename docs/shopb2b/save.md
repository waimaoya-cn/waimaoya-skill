# B2B询盘-保存

> 路径：`POST /api/skill/shopb2b/save`
> **传 `id` = 更新对应记录；不传 `id` = 新增。**

> ⚠️ **实测必传字段**：`customer_id` 和 `product_ids` 官方标选填，但**缺失会触发服务端 PHP 异常**。新增询盘建议显式传 `customer_id: 0`（游客）+ `product_ids: []`（通用询盘）。

## 用途

新增或更新一条 B2B 店铺询盘记录（整条编辑）。仅改处理状态请用 [更改状态](./change-status.md)（支持批量）。

## 请求参数（JSON Body）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int/string | 否 | 询盘 ID。传则更新，不传则新增 |
| `name` | string | 是 | 顾客姓名 |
| `email` | string | 是 | 顾客电子邮箱 |
| `phone` | string | 否 | 顾客电话 |
| `message` | string | 否 | 顾客留言内容 |
| `product_ids` | array | 否 | 关联商品 ID 数组 |
| `customer_id` | int | 否 | 顾客账号 ID，`0` 表示游客 |
| `status` | int | 否 | 处理状态：`1` 未处理，`2` 已处理 |
| `remark` | string | 否 | 后台客服备注 |

## 请求示例

```bash
node scripts/proxy/api-call.js POST /api/skill/shopb2b/save --data body.json
```

`body.json`（更新示例，含 `id`）：

```json
{
  "id": "216",
  "product_ids": ["6984"],
  "customer_id": 592,
  "name": "Terry zhao",
  "email": "customer@example.com",
  "phone": "8632132",
  "message": "54645652222222222",
  "status": 1,
  "remark": ""
}
```

## 响应示例

```json
{
  "code": 200,
  "data": {
    "id": 216,
    "shop_id": 346,
    "status": 1,
    "customer_id": 592,
    "product_ids": ["6984"],
    "name": "Terry zhao",
    "email": "customer@example.com",
    "phone": "8632132",
    "message": "54645652222222222",
    "remark": "",
    "created_at": "2026-07-02 12:25:13",
    "updated_at": "2026-07-09 18:19:32",
    "is_deleted": 2,
    "deleted_at": 0
  },
  "message": "success"
}
```

## 返回字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `data` | object | 保存后的最新询盘记录（字段同 [列表](./list.md) 元素） |
| `data.updated_at` | string | 更新后刷新的时间 |

## 注意事项

1. 传 `id` 更新、不传 `id` 新增；更新成功后 `updated_at` 刷新。
2. `name`、`email` 为核心识别信息，建议必填。
3. 仅改处理状态推荐用 [更改状态](./change-status.md)（支持批量）；本接口用于整条新增/编辑。
4. 更新前建议先 [详细](./info.md) 拿到当前数据作为底本。
5. 返回的 `data` 即保存后的最新记录，可直接用于回显。
6. `code 10000025`（非 B2B，本模块为 B2B 内置功能）→ 立即停止。

## 相关接口

[详细](./info.md) · [列表](./list.md) · [更改状态](./change-status.md)

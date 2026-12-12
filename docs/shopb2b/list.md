# B2B询盘-列表

> 路径：`GET /api/skill/shopb2b/list`

## 用途

获取 B2B 店铺询盘记录列表，支持分页、多条件搜索，正常列表 / 回收站列表切换。

## 请求参数（GET Query）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `is_deleted` | int | **是** | `2` 正常询盘列表，`1` 回收站列表 |
| `pageNum` | int | 否 | 页码 |
| `pageSize` | int | 否 | 每页条数，默认 `20` |
| `status` | int | 否 | 处理状态：`1` 未处理，`2` 已处理 |
| `name` | string | 否 | 顾客姓名（模糊搜索） |
| `email` | string | 否 | 顾客邮箱（模糊搜索） |
| `phone` | string | 否 | 顾客电话（模糊搜索） |
| `created_at_begin` | string | 否 | 创建时间-开始，格式 `2026-08-12 00:00:00` |
| `created_at_end` | string | 否 | 创建时间-结束，同上格式 |
| `updated_at_begin` | string | 否 | 更新时间-开始，同上格式 |
| `updated_at_end` | string | 否 | 更新时间-结束，同上格式 |

## 请求示例

> ⚠️ 多参数查询用 `--query` 文件（Windows 下 URL 里的 `&` 会被 shell 拆断）。单参数可直接写入 path。

```bash
# 正常列表（单参数可直接写 path）
node scripts/proxy/api-call.js GET "/api/skill/shopb2b/list?is_deleted=2"

# 多参数筛选（推荐 --query 文件）
node scripts/proxy/api-call.js GET /api/skill/shopb2b/list --query q.json
# q.json: {"is_deleted":2,"status":1,"pageNum":1,"pageSize":20,"created_at_begin":"2026-07-01 00:00:00","created_at_end":"2026-07-31 23:59:59"}

# 回收站列表
node scripts/proxy/api-call.js GET "/api/skill/shopb2b/list?is_deleted=1"
```

## 响应示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 216,
        "shop_id": 346,
        "status": 1,
        "customer_id": 592,
        "product_ids": ["6984"],
        "name": "Terry zhao",
        "email": "customer@example.com",
        "phone": "8632132",
        "message": "5464565",
        "remark": "",
        "created_at": "2026-07-02 12:25:13",
        "updated_at": "2026-07-02 12:25:13",
        "is_deleted": 2,
        "deleted_at": 0
      }
    ],
    "total": 37,
    "pageSize": 20,
    "totalPage": 2
  },
  "message": "success"
}
```

## 返回字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.total` | int | 询盘总条数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |
| `data.list` | array | 询盘记录数组 |

### list 元素字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 询盘记录 ID |
| `shop_id` | int | 所属店铺 ID |
| `status` | int | 处理状态：`1` 未处理，`2` 已处理 |
| `customer_id` | int | 顾客账号 ID，`0` 表示游客提交 |
| `product_ids` | array | 关联商品 ID 数组，可能为空 |
| `name` | string | 顾客姓名 |
| `email` | string | 顾客电子邮箱 |
| `phone` | string | 顾客电话 |
| `message` | string | 顾客留言内容 |
| `remark` | string | 后台客服内部备注（非顾客提交） |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `is_deleted` | int | `2` 正常询盘，`1` 已进回收站 |
| `deleted_at` | int | 软删除时间戳，`0` 表示未删除 |

## 注意事项

1. `is_deleted` **必传**：`2` 正常列表，`1` 回收站列表。
2. `customer_id = 0` 表示游客（未登录顾客）提交。
3. `product_ids` 为空数组 = 通用询盘（未关联具体商品）。
4. 搜索字段（`status`/`name`/`email`/`phone`）可组合多条件筛选。
5. 时间区间参数成对使用，格式 `YYYY-MM-DD HH:mm:ss`。
6. 多参数查询用 `--query` 文件，避免 Windows shell 拆断 `&`。
7. `code 10000025` = 店铺类型不支持（非 B2B）→ 立即停止（本模块为 B2B 内置功能）。

## 相关接口

[详细](./info.md) · [保存](./save.md) · [更改状态](./change-status.md) · [软删除](./soft-delete.md) · [恢复](./recover.md)

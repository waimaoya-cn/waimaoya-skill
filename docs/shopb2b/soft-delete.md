# B2B询盘-软删除

> 路径：`POST /api/skill/shopb2b/soft-delete`
> 配对：[软删除-恢复](./recover.md)。**软删除 = 移入回收站（可恢复），非物理删除。**

## 用途

批量软删除询盘 → 进入回收站（`is_deleted` 由 `2` 变为 `1`）。数据仍保留，可通过 [恢复](./recover.md) 还原。

## 请求参数（JSON Body）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 询盘记录 ID 数组，支持批量 |

## 请求示例

```bash
node scripts/proxy/api-call.js POST /api/skill/shopb2b/soft-delete --data body.json
```

`body.json`：

```json
{ "ids": [216] }
```

## 响应示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 提示信息 |
| `data` | array | 成功时为空数组 `[]` |

## 注意事项

1. `ids` 支持批量，一次性软删除多条。
2. 软删除为逻辑删除，仅将 `is_deleted` 由 `2` 改为 `1`，数据保留在回收站，**未物理删除**。
3. 查看回收站：调用 [列表](./list.md) 时传 `is_deleted=1`。
4. 恢复回收站询盘：用 [软删除-恢复](./recover.md)。
5. `code 10000025`（非 B2B，本模块为 B2B 内置功能）→ 立即停止。

## 相关接口

[软删除-恢复](./recover.md) · [列表](./list.md)

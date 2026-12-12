# B2B询盘-软删除-恢复

> 路径：`POST /api/skill/shopb2b/recover`
> 配对：[软删除](./soft-delete.md)。**恢复 = 移出回收站。**

## 用途

批量将回收站中的询盘恢复为正常询盘（`is_deleted` 由 `1` 改回 `2`）。

## 请求参数（JSON Body）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 询盘记录 ID 数组，支持批量 |

## 请求示例

```bash
node scripts/proxy/api-call.js POST /api/skill/shopb2b/recover --data body.json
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

1. `ids` 支持批量，一次性恢复多条。
2. 恢复将 `is_deleted` 由 `1` 改回 `2`，询盘移出回收站、重回正常列表。
3. 仅回收站（`is_deleted=1`）中的询盘可被恢复；先用 [列表](./list.md) 传 `is_deleted=1` 查看。
4. 与 [软删除](./soft-delete.md) 互为配对：软删除移入回收站，恢复移出回收站。
5. `code 10000025`（非 B2B，本模块为 B2B 内置功能）→ 立即停止。

## 相关接口

[软删除](./soft-delete.md) · [列表](./list.md)

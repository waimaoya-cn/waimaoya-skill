# B2B询盘-更改状态

> 路径：`POST /api/skill/shopb2b/change-status`
> **批量**更改询盘处理状态。

## 用途

批量将若干询盘的处理状态统一改为「未处理」或「已处理」。

## 请求参数（JSON Body）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 询盘记录 ID 数组，支持批量 |
| `status` | int | 是 | 目标处理状态：`1` 未处理，`2` 已处理 |

## 请求示例

```bash
node scripts/proxy/api-call.js POST /api/skill/shopb2b/change-status --data body.json
```

`body.json`：

```json
{ "ids": [216], "status": 2 }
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

1. `ids` 支持批量，一次性统一更新为同一 `status`。
2. `status`：`1` 未处理，`2` 已处理。
3. 本接口仅更新处理状态；编辑其他字段请用 [保存](./save.md)。
4. `code 10000025`（非 B2B，本模块为 B2B 内置功能）→ 立即停止。

## 相关接口

[列表](./list.md) · [保存](./save.md)

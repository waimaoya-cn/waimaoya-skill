# URL重定向-更新

> 路径：`POST /api/skill/redirect/update`
> 此接口用于更新一条已有的重定向规则。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 重定向记录 ID |
| `path` | string | 是 | 要重定向的旧路径 |
| `target` | string | 是 | 重定向的目标路径。必须以 `/` 开头（站内路径）；外部 URL（如 `https://example.com`）会被拒绝 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 489,
        "shop_id": 15,
        "path": "/products/xxxxx1",
        "target": "/products/yyyyy2",
        "updated_at": "2026-06-04 11:33:36",
        "created_at": "2026-06-04 11:32:13",
        "type": 10,
        "o_id": 0
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 更新后的重定向完整信息 |
| `id` | int | 重定向记录 ID |
| `shop_id` | int | 店铺 ID |
| `path` | string | 旧路径 |
| `target` | string | 目标路径 |
| `type` | int | 重定向类型 |
| `o_id` | int | 对应实体 ID |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |

## 注意
1. 通过 `id` 指定要更新的重定向记录
2. 仅可更新 `path` 和 `target`，`type` 和 `o_id` 由系统维护不可更改
3. 系统自动生成的重定向（`type` 1~5）**不允许修改**，更新时返回 `code=100305002`（系统创建redirect，不允许修改）；仅手动类型（`type=10`）可更新
4. 此接口为全量更新，需传入完整的 `path` 和 `target`,  可以先通过[URL重定向-详细](./info.md)获取信息，然后再进行全量更新
5. `path` 必须以 `/` 开头且不能与 `target` 相同

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/redirect/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 489,
    "path": "/products/xxxxx1",
    "target": "/products/yyyyy2"
}'
```

## 补充说明（实测/建议）
1. 更新一条已有重定向规则的 `path` 和 `target`。**全量更新**，需传入完整字段。建议先通过 [详情](./info.md) 获取当前数据。
2. 此接口为全量更新，需传入完整数据。建议先通过 [详情](./info.md) 获取当前数据再修改提交。
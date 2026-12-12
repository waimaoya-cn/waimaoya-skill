# B2C商品询盘-软删除

> 路径：`POST /api/skill/addons-b2cinquire/soft-delete`
> 将指定询盘软删除（移入回收站）。本质是将 `is_deleted` 字段设置为 `1`，删除后的询盘可通过 [B2C商品询盘-列表](./list.md) 的 `is_deleted=1` 参数在回收站查看。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 询盘记录 ID 数组，支持批量操作 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]` |

## 注意

1. 软删除后数据仍保留，`is_deleted` 设为 `1`
2. 通过 [B2C商品询盘-列表](./list.md) 传 `is_deleted=1` 可查看回收站中的询盘
3. 回收站中的询盘可通过 [B2C商品询盘-软删除-恢复](./recover.md) 接口恢复为正常状态（将 `is_deleted` 改回 `2`）

## 请求示例

### 单个删除

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/soft-delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[83]}'
```

### 批量删除

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/soft-delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[83,84,85]}'
```

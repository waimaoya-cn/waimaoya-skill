# B2C商品询盘-软删除-恢复

> 路径：`POST /api/skill/addons-b2cinquire/recover`
> 将回收站中的询盘恢复为正常状态。本质是将 `is_deleted` 字段从 `1` 改回 `2`。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 询盘记录 ID 数组，支持批量操作。通过 [B2C商品询盘-列表](./list.md) 传 `is_deleted=1` 从回收站获取 |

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

无特殊注意事项。

## 请求示例

### 单个恢复

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/recover' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[83]}'
```

### 批量恢复

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/recover' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[83,84,85]}'
```

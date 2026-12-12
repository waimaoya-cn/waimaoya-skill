# B2C商品询盘-更改状态

> 路径：`POST /api/skill/addons-b2cinquire/change-status`
> 修改指定询盘的处理状态，支持批量操作。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 询盘记录 ID 数组，通过 [B2C商品询盘-列表](./list.md) 获取，支持批量 |
| `status` | int | 是 | 处理状态：`1` 未处理，`2` 已处理 |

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

### 单个修改

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[83],"status":2}'
```

### 批量修改

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[83,84,85],"status":2}'
```

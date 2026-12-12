# 商品常见问答-删除

> 路径：`POST /api/skill/addons-prodfaq/delete`
> 删除指定的商品常见问答组（支持批量删除）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 常见问答记录 ID 数组，支持批量删除。ID 通过 [商品常见问答-列表](./list.md) 获取 |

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
| `data` | Array | 返回数据（删除成功时为空数组） |
| `message` | String | 执行结果的文字描述 |

## 注意
1. `ids` 为数组格式，支持单个删除（如 `[31]`）和批量删除（如 `[31, 32, 33]`）。
2. 删除操作不可逆，请确认后再执行。
3. 删除后，前台商城商品详情页将不再显示对应常见问答。
4. `ids` 为空或非数组时返回 `code=106301001`；删除不存在的 ID 时返回 `code=106301003`。

## 请求示例

### cURL — 删除单个

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids": [31]}'
```

### cURL — 批量删除

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids": [31, 32, 33]}'
```

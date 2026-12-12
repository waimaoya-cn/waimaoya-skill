# 商品常见问答-更改状态

> 路径：`POST /api/skill/addons-prodfaq/change-status`
> 单独更改指定商品常见问答组的开启/关闭状态。如需更改其他字段，请使用 [商品常见问答-更新](./update.md)。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 常见问答记录 ID，通过 [商品常见问答-列表](./list.md) 获取 |
| `status` | int | 是 | 目标状态。`1` 开启，`2` 关闭 |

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
| `data` | Array | 返回数据 |
| `message` | String | 执行结果的文字描述 |

## 注意
1. 本 API 仅用于更改状态，如需修改其他字段（名称、内容、权重等），请使用 [商品常见问答-更新](./update.md)。
2. 状态改为 `2`（关闭）后，前台商城商品详情页将不再显示该常见问答。
3. 该操作为单条操作，每次只能更改一条记录的状态。

## 请求示例

### cURL — 开启

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 27, "status": 1}'
```

### cURL — 关闭

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 27, "status": 2}'
```

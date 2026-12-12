# URL重定向-详细

> 路径：`GET /api/skill/redirect/info`
> 此接口用于获取指定重定向记录的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 重定向记录 ID |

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
| `data.id` | int | 重定向记录 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.path` | string | 要重定向的旧路径 |
| `data.target` | string | 重定向的目标路径 |
| `data.type` | int | 重定向类型。`1` = 商品，`2` = 商品专辑，`3` = 自定义页面，`4` = 博客文章，`5` = 博客专辑，`10` = 手动添加 |
| `data.o_id` | int | 对应的实体 ID。手动添加的重定向值为 `0` |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 最后更新时间 |

## 注意
1. 可用于 [URL重定向-更新](./update.md)   的前置步骤，获取当前数据后进行修改
2. 查询不存在的 `id` 时，接口返回 `code=200` 且 `data=null`（不视为错误）

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/redirect/info?id=489' \
--header 'skill-access-token: {your-skill-access-token}'
```

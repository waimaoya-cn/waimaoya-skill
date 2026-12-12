# 商品专辑列表-专辑列表页-删除

> 路径：`POST /api/skill/addons-prodcollection/page-delete`
> 删除「专辑列表页」中的数据，支持一次删除多个

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要删除的记录 ID 数组，从 [专辑列表页-列表](./collections-list.md) 获取 |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 删除成功时返回空数组 `[]` |

## 注意
1. `ids` 为记录 ID 数组，支持一次删除多个，例如 `{"ids":[5,6]}`。
2. 记录 ID 通过 [专辑列表页-列表](./collections-list.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodcollection/page-delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[5]}'
```

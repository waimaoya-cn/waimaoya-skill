# 商品属性色卡-删除

> 路径：`POST /api/skill/addons-colorcard/delete`
> 删除商品属性色卡，支持一次删除多个

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要删除的色卡 ID 数组，从 [商品属性色卡-列表](./list.md) 获取 |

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
1. `ids` 为色卡 ID 数组，支持一次删除多个，例如 `{"ids":[9,10]}`。
2. 色卡 ID 通过 [商品属性色卡-列表](./list.md) 获取。
3. `ids` 为空或非数组时返回 `code=107101001`；删除不存在的 ID 时返回 `code=107101003`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-colorcard/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[9]}'
```

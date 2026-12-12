# 商品附加属性-属性-删除

> 路径：`POST /api/skill/addons-prodattr/attr-delete`
> 删除指定的商品附加属性（支持批量删除）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 属性 ID 列表 |

**错误码**：`ids` 为空或不是数组时返回 `106901001`（prodattr id is empty）；删除失败时返回 `106901003`（prodattr delete fail）。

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
| `data` | array | 空数组 |

## 注意
1. 支持批量删除，`ids` 可传入多个属性 ID。
2. 删除属性后，该属性下的子项和商品关联关系也会一并删除。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodattr/attr-delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids": [46]}'
```

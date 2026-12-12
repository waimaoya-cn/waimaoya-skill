# 商品自定义属性-删除

> 路径：`POST /api/skill/addons-additionattr/delete`
> 删除「商品自定义属性」插件的自定义属性组。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 要删除的自定义属性组 id 数组，如 `[71]` |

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
| `data` | array | 删除成功时返回空数组 `[]` |

## 注意

1. 自定义属性组 id 从 [商品自定义属性-列表](./list.md) 获取。
2. 删除自定义属性组后，该组与商品的绑定关系（[商品自定义属性-商品列表](./products.md)）将一并解除。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-additionattr/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[71]}'
```

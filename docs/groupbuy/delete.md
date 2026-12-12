# 商品组合购买-删除

> 路径：`POST /api/skill/addons-groupbuy/delete`
> 删除指定的商品搭配组合购买方案（支持批量删除）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 组合方案 ID 列表 |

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
1. 支持批量删除，`ids` 可传入多个组合方案 ID。
2. 删除组合方案后，该方案下关联的商品关系也会一并解除。
3. 删除的组合 ID 必须真实存在，传入不存在的 ID 时接口返回删除失败错误（`groupby delete fail`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-groupbuy/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids": [20]}'
```

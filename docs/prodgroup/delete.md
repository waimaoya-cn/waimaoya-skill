# WaiMaoYa-插件-商品组-删除

> 路径：`POST /api/skill/addons-prodgroup/delete`
> 删除指定商品组（支持批量删除）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array(int) | 是 | 商品组 ID 列表 |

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
| `data` | Array | 空数组 |

## 注意
1. 支持批量删除，`ids` 可传入多个商品组 ID。
2. 删除商品组后，该组下关联的商品关系也会一并解除。
3. 删除操作不可逆，请谨慎操作。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodgroup/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids": [12]}'
```

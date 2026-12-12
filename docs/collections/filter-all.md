# 商品专辑筛选器-全部过滤属性

> 路径：`GET /api/skill/product-collection/get-all-filter-attr`
> 此接口用于获取商品专辑页面可用的所有筛选条件类型（系统默认筛选条件）。返回的 key 可用于配置商品专辑的筛选规则。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "key": "price",
            "Label": "Price"
        },
        {
            "key": "vendor",
            "Label": "Vendor"
        },
        {
            "key": "availability",
            "Label": "Availability"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array[Object] | 系统默认筛选条件列表 |
| `key` | string | 筛选条件标识。`price` = 按价格筛选，`vendor` = 按供应商/品牌筛选，`availability` = 按库存可用性筛选 |
| `Label` | string | 前台展示的标签名称 |

## 注意
1. 系统默认仅支持这 3 个筛选条件（price、vendor、availability），如需更多筛选属性需使用 Typesense 插件实现

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product-collection/get-all-filter-attr' \
--header 'skill-access-token: {your-skill-access-token}'
```

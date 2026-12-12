# 商品专辑筛选器-当前过滤属性

> 路径：`GET /api/skill/product-collection/get-current-filter-attr`
> 此接口用于获取当前店铺已启用的商品专辑筛选条件。与 [商品专辑筛选器-全部过滤属性](./filter-all.md) 不同，此接口只返回当前店铺配置中已勾选启用的筛选条件。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "Label": "Price",
            "key": "price"
        },
        {
            "Label": "Vendor",
            "key": "vendor"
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
| `data` | Array[Object] | 当前已启用的筛选条件列表 |
| `key` | string | 筛选条件标识。`price` = 按价格筛选，`vendor` = 按供应商/品牌筛选，`availability` = 按库存可用性筛选 |
| `Label` | string | 前台展示的标签名称 |

## 注意
1. 此接口返回的是当前店铺配置中已开启的筛选条件，可能少于 [商品专辑筛选器-全部过滤属性](./filter-all.md) 返回的 3 个全部条件
2. 通过筛选条件设置（set）接口可调整哪些条件启用
3. 系统默认仅支持 3 个筛选条件，如需更多筛选属性需使用 Typesense 插件实现

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product-collection/get-current-filter-attr' \
--header 'skill-access-token: {your-skill-access-token}'
```

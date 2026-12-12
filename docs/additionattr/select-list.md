# 商品自定义属性-下拉条列表

> 路径：`GET /api/skill/addons-additionattr/get-group-select`
> 用于商品创建、商品编辑时选择自定义属性。该 API 主要用于商品创建和商品更新，为商品选择自定义属性 id，相关使用场景见 [商品-创建](../products/api/product-create.md)、[商品-更新-全量更新](../products/api/product-update.md)。注意：该 API 返回的是**状态为开启（status=1）**的属性组。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 73,
            "title": "下拉条"
        },
        {
            "id": 70,
            "title": "定制喵测试自定义属性"
        },
        {
            "id": 69,
            "title": "礼服自定义尺寸"
        },
        {
            "id": 66,
            "title": "212 [copy] [copy]"
        },
        {
            "id": 64,
            "title": "只有自定义颜色 + 自定义size （正常自定义属性） [copy]"
        }
    ],
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 商品自定义属性列表 |
| `data[].id` | int | 自定义属性组 id |
| `data[].title` | string | 自定义属性的名称 |

## 注意

1. 该 API 返回的是**状态为开启（status=1）**的属性组（未按 type 过滤），用于下拉条选择。
2. 返回的自定义属性组 id，可以用于 [商品自定义属性-详细](./info.md)、[商品自定义属性-更新商品](./add-and-delete-products.md)、[商品自定义属性-删除商品](./delete-products.md) 等接口。
3. 该 API 主要用于商品创建和商品更新，为商品选择自定义属性 id：
   - 商品创建时，通过该 API 获取自定义属性组列表，选择自定义属性 id，详见 [商品-创建](../products/api/product-create.md)。
   - 商品更新时（全量更新），通过该 API 获取自定义属性组列表，选择自定义属性 id，详见 [商品-更新-全量更新](../products/api/product-update.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-additionattr/get-group-select' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

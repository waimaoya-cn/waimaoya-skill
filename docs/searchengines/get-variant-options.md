# 搜索引擎-商品规格列表

> 路径：`GET /api/skill/addons-searchengines/get-variant-options`
> 得到店铺所有的**商品规格名称**列表。当商品搜索表创建（[搜索引擎-商品搜索表-创建](./create-product-collection.md)）时，通过本 API 得到所有的商品规格列表，然后进行勾选商品规格字段，用于构建商品表结构字段。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "variant_options": [
      "Dress Color",
      "Fabric",
      "Length",
      "Material",
      "Style",
      "size",
      "Size Group",
      "颜色",
      "材质",
      "尺码",
      "规格1",
      "规格2",
      "规格3"
    ]
  },
  "message": "success"
}
```

> 说明：返回示例已精简（实际返回包含店铺全部商品规格名称，可能数量较多且含多语言规格名）。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.variant_options` | array | 商品规格名称列表（字符串数组，可能含多语言规格名） |
| `message` | string | 提示信息 |

## 注意

1. 该接口用于**创建商品搜索表时勾选规格字段**（详见 [搜索引擎-商品搜索表-创建](./create-product-collection.md)）。
2. 规格名称可能包含多种语言（如英文 color、中文 颜色、日文 カラー 等），返回全部规格。
3. 已勾选的规格会作为搜索表字段（facet 分面字段，如 color、size），用于前台侧栏属性过滤。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get-variant-options' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

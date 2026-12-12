# 搜索引擎-商品附加属性列表

> 路径：`GET /api/skill/addons-searchengines/get-addition-attrs`
> 得到店铺所有的**商品附加属性**。当商品搜索表创建（[搜索引擎-商品搜索表-创建](./create-product-collection.md)）时，通过本 API 得到所有的商品附加属性，然后进行勾选商品附加属性字段，用于构建商品表结构字段。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "addition_attrs": [
      "材料（默认）",
      "Thickness11",
      "Length",
      "Sleeve",
      "Fit Type",
      "Elasticity",
      "Season",
      "Decoration",
      "Pattern Type",
      "材料",
      "产地",
      "年份",
      "保修服务",
      "Nickline",
      "Pattern",
      "Style"
    ]
  },
  "message": "success"
}
```

> 说明：返回示例为完整示例（实际返回包含店铺全部商品附加属性）。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.addition_attrs` | array | 商品附加属性名称列表（字符串数组，可能含多语言属性名） |
| `message` | string | 提示信息 |

## 注意

1. 该接口用于**创建商品搜索表时勾选附加属性字段**（详见 [搜索引擎-商品搜索表-创建](./create-product-collection.md)）。
2. 使用前需要先创建商品附加属性（WaiMaoYa 商品附加属性插件）。
3. 已勾选的附加属性会作为搜索表字段（facet 分面字段，如 Length、Sleeve、Style 等），用于前台侧栏属性过滤。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get-addition-attrs' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

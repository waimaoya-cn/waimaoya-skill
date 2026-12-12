# 搜索引擎-搜索表数据-详情

> 路径：`GET /api/skill/addons-searchengines/get-collection-data-info`
> 获取搜索引擎插件的**搜索表单个文档详情**（按搜索表名称 + 文档 ID）。返回商品同步到搜索表后的完整数据（含向量 embedding）。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `collectionName` | string | 是 | 商品搜索表名称，通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 返回的 `name` 字段得到（如 `COLLECTION_NAME_FROM_LIST`） |
| `id` | string | 是 | 文档 ID（商品 ID） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "data": {
      "availability": 1,
      "body_html": "\nThe Iconic Silhouette...",
      "collection_ids": [388, 371],
      "compare_at_price": 0,
      "created_at": 1779537971,
      "embedding": [0.04660610109567642, 0.016158543527126312, -0.012247243896126747],
      "final_sale_count": 1,
      "handle": "crossbody-bag-black-backpack-eqhijfrt",
      "height": "960",
      "height_2": "0",
      "id": "7036",
      "image": "/product/15/image/2026/05/23/42fb5fc3d3f7af099f78ae558ab36347.jpg",
      "image2": "",
      "is_deleted": 2,
      "price": 350,
      "qty": 993,
      "ratio": "0.77",
      "ratio_2": "0",
      "sale_count": 1,
      "short_description": "",
      "spu": "",
      "status": 1,
      "sub_title": "",
      "tag": [],
      "title": "Crossbody bag black backpack",
      "type": 1,
      "variants": [
        {
          "compare_at_price": "0.00",
          "id": 48940,
          "image": "/product/15/image/2026/05/23/42fb5fc3d3f7af099f78ae558ab36347.jpg",
          "option1": "",
          "option2": "",
          "option3": "",
          "position": 0,
          "price": "350.00",
          "qty": 993,
          "sku": "crossbody-bag-black-backpack-0"
        }
      ],
      "vendor": "Bags",
      "virtual_sales_count": 0,
      "width": "740",
      "width_2": "0"
    }
  },
  "message": "success"
}
```

> 说明：返回示例中 `embedding` 数组已省略大部分数值（实际为 512 维向量），`body_html` 已截断。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.data` | object | 文档详情（商品同步到搜索表的完整数据，字段同搜索表字段定义） |
| `data.data.id` | string | 商品 ID（文档 ID，为字符串，如 "7036"） |
| `data.data.handle` | string | 商品 handle |
| `data.data.title` | string | 商品标题 |
| `data.data.sub_title` | string | 副标题 |
| `data.data.body_html` | string | 商品描述 |
| `data.data.short_description` | string | 简短描述 |
| `data.data.spu` | string | SPU |
| `data.data.status` | int64 | 状态 |
| `data.data.type` | int64 | 类型 |
| `data.data.is_deleted` | int64 | 是否删除 |
| `data.data.availability` | int64 | 可用性 |
| `data.data.price` | float | 价格 |
| `data.data.compare_at_price` | float | 划线价 |
| `data.data.qty` | int64 | 库存 |
| `data.data.sale_count / final_sale_count / virtual_sales_count` | int64 | 销量/最终销量/虚拟销量 |
| `data.data.collection_ids` | array | 所属专辑 ID 数组 |
| `data.data.vendor` | string | 品牌/供应商 |
| `data.data.tag` | array | 标签 |
| `data.data.image / image2` | string | 商品图（相对路径，需拼接 attachment_url） |
| `data.data.width / height / ratio` | string | 主图宽/高/比例 |
| `data.data.width_2 / height_2 / ratio_2` | string | 第二张图宽/高/比例 |
| `data.data.embedding` | array | 商品图向量（512 维，用于以图搜图） |
| `data.data.variants` | array | 商品规格变体：id、sku、price、compare_at_price、qty、image、option1/2/3、position |
| `data.data.options` | array | 商品规格选项 |
| `data.data.created_at` | int64 | 创建时间（时间戳） |
| `message` | string | 提示信息 |

## 注意

1. `collectionName` 参数通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 接口返回的 `name` 字段获取；`id` 为文档 ID（商品 ID），可通过 [搜索引擎-搜索表数据-列表](./get-collection-data-list.md) 接口获取。
2. 文档数据中的字段与搜索表字段定义一致（详见 [搜索引擎-商品搜索表-列表](./list-collections.md) 的"字段类型速查表"）。
3. `image` / `image2` 为相对路径，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `attachment_url` 拼接得到完整 URL。
4. `embedding` 为 512 维商品图向量，用于相似图片搜索。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get-collection-data-info?collectionName=COLLECTION_NAME_FROM_LIST&id=7036' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

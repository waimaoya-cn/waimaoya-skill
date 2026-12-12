# 搜索引擎-搜索表数据-列表

> 路径：`GET /api/skill/addons-searchengines/get-collection-data-list`
> 获取搜索引擎插件的**搜索表数据列表**（分页）。返回指定商品搜索表中的文档数据（商品同步到搜索表后的完整数据，含向量 embedding）。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `collectionName` | string | 是 | 商品搜索表名称，通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 返回的 `name` 字段得到（如 `COLLECTION_NAME_FROM_LIST`） |
| `pageNum` | int | 否 | 页码，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "data": {
      "facet_counts": [],
      "found": 5,
      "hits": [
        {
          "document": {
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
          },
          "highlight": [],
          "highlights": []
        }
      ],
      "out_of": 5,
      "page": 1,
      "request_params": {
        "collection_name": "COLLECTION_NAME_FROM_LIST",
        "first_q": "*",
        "per_page": 1,
        "q": "*"
      },
      "search_cutoff": false,
      "search_time_ms": 0
    },
    "pageCount": 5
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
| `data.data` | object | TypeSense 搜索返回结构 |
| `data.data.found` | int | 搜索表中文档总数 |
| `data.data.out_of` | int | 总文档数 |
| `data.data.page` | int | 当前页 |
| `data.data.hits` | array | 文档命中列表 |
| `data.data.hits[].document` | object | 文档数据（商品同步到搜索表的完整数据，字段同搜索表字段定义） |
| `data.data.hits[].document.id` | string | 商品 ID |
| `data.data.hits[].document.handle` | string | 商品 handle |
| `data.data.hits[].document.title` | string | 商品标题 |
| `data.data.hits[].document.price` | float | 商品价格 |
| `data.data.hits[].document.qty` | int | 库存 |
| `data.data.hits[].document.embedding` | array | 商品图向量（512 维） |
| `data.data.hits[].highlight / highlights` | array | 高亮信息（无搜索词时为空） |
| `data.data.facet_counts` | array | 分面统计（默认查询为空） |
| `data.data.request_params` | object | 请求参数回显：collection_name、q（查询词）、first_q、per_page |
| `data.data.search_cutoff` | bool | 是否搜索截断 |
| `data.data.search_time_ms` | int | 搜索耗时（毫秒） |
| `data.pageCount` | int | 总页数 |
| `message` | string | 提示信息 |

### document 字段说明（商品搜索表数据）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 商品 ID |
| `handle` | string | 商品 handle |
| `title` | string | 商品标题 |
| `sub_title` | string | 副标题 |
| `body_html` | string | 商品描述 |
| `short_description` | string | 简短描述 |
| `spu` | string | SPU |
| `status` | int64 | 状态 |
| `type` | int64 | 类型 |
| `is_deleted` | int64 | 是否删除 |
| `availability` | int64 | 可用性 |
| `price` | float | 价格 |
| `compare_at_price` | float | 划线价 |
| `qty` | int64 | 库存 |
| `sale_count / final_sale_count / virtual_sales_count` | int64 | 销量/最终销量/虚拟销量 |
| `collection_ids` | array | 所属专辑 ID 数组 |
| `vendor` | string | 品牌/供应商 |
| `tag` | array | 标签 |
| `image / image2` | string | 商品图（相对路径，需拼接 attachment_url） |
| `width / height / ratio` | string | 主图宽/高/比例 |
| `width_2 / height_2 / ratio_2` | string | 第二张图宽/高/比例 |
| `embedding` | array | 商品图向量（512 维，用于以图搜图） |
| `variants` | array | 商品规格变体：id、sku、price、compare_at_price、qty、image、option1/2/3、position |
| `options` | array | 商品规格选项 |

## 注意

1. `collectionName` 参数通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 接口返回的 `name` 字段获取（如 `COLLECTION_NAME_FROM_LIST`）。
2. 文档数据中的字段与搜索表字段定义一致（详见 [搜索引擎-商品搜索表-列表](./list-collections.md) 的"字段类型速查表"）。
3. `image` / `image2` 为相对路径，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `attachment_url` 拼接得到完整 URL。
4. `embedding` 为 512 维商品图向量，用于相似图片搜索。
5. 查看单个文档详细使用 [搜索引擎-搜索表数据-详情](./get-collection-data-info.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get-collection-data-list?pageNum=1&pageSize=20&collectionName=COLLECTION_NAME_FROM_LIST' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

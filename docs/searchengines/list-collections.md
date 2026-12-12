# 搜索引擎-商品搜索表-列表

> 路径：`GET /api/skill/addons-searchengines/list-collections`
> 获取搜索引擎插件的**搜索表（collection）列表**。搜索表基于 TypeSense 搜索引擎创建，本接口返回所有搜索表的字段定义（含商品搜索表和商品图搜索表）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "data": [
      {
        "created_at": 1786089974,
        "default_sorting_field": "",
        "enable_nested_fields": true,
        "fields": [
          {
            "facet": false,
            "index": true,
            "infix": false,
            "locale": "",
            "name": "handle",
            "optional": false,
            "sort": false,
            "stem": false,
            "type": "string"
          },
          {
            "facet": true,
            "index": true,
            "infix": false,
            "locale": "",
            "name": "price",
            "optional": false,
            "range_index": true,
            "sort": true,
            "stem": false,
            "type": "float"
          },
          {
            "facet": false,
            "index": true,
            "infix": false,
            "locale": "",
            "name": "image_base64",
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "image"
          },
          {
            "embed": {
              "from": ["image_base64"],
              "model_config": {
                "model_name": "ts/clip-vit-b-p32"
              }
            },
            "facet": false,
            "hnsw_params": {
              "M": 16,
              "ef_construction": 200
            },
            "index": true,
            "infix": false,
            "locale": "",
            "name": "embedding",
            "num_dim": 512,
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "float[]",
            "vec_dist": "cosine"
          },
          {
            "facet": true,
            "index": true,
            "infix": false,
            "locale": "",
            "name": "color",
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "string[]"
          },
          {
            "facet": true,
            "index": true,
            "infix": false,
            "locale": "",
            "name": "size",
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "string[]"
          }
        ],
        "name": "COLLECTION_NAME_FROM_LIST",
        "num_documents": 5,
        "symbols_to_index": [],
        "token_separators": []
      },
      {
        "created_at": 1786089823,
        "default_sorting_field": "",
        "enable_nested_fields": false,
        "fields": [
          {
            "facet": false,
            "index": false,
            "infix": false,
            "locale": "",
            "name": "image_base64",
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "image"
          },
          {
            "embed": {
              "from": ["image_base64"],
              "model_config": {
                "model_name": "ts/clip-vit-b-p32"
              }
            },
            "facet": false,
            "hnsw_params": {
              "M": 16,
              "ef_construction": 200
            },
            "index": true,
            "infix": false,
            "locale": "",
            "name": "embedding",
            "num_dim": 512,
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "float[]",
            "vec_dist": "cosine"
          },
          {
            "facet": false,
            "index": false,
            "infix": false,
            "locale": "",
            "name": "image_type",
            "optional": true,
            "sort": false,
            "stem": false,
            "type": "string"
          },
          {
            "facet": false,
            "index": false,
            "infix": false,
            "locale": "",
            "name": "created_at",
            "optional": false,
            "sort": false,
            "stem": false,
            "type": "int64"
          }
        ],
        "name": "COLLECTION_NAME_FROM_LIST",
        "num_documents": 14,
        "symbols_to_index": [],
        "token_separators": []
      }
    ]
  },
  "message": "success"
}
```

> 说明：返回示例已精简（fields 数组仅展示部分字段），实际返回包含全部字段定义。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.data` | array | 搜索表（collection）列表 |
| `data.data[].name` | string | 搜索表名称（命名规则见下方说明） |
| `data.data[].created_at` | int | 创建时间（时间戳） |
| `data.data[].default_sorting_field` | string | 默认排序字段 |
| `data.data[].enable_nested_fields` | bool | 是否启用嵌套字段（商品搜索表为 true，商品图搜索表为 false） |
| `data.data[].num_documents` | int | 搜索表中文档数量（已同步的商品/图片数量） |
| `data.data[].fields` | array | 字段定义列表（TypeSense 字段结构，详见下方说明） |
| `data.data[].symbols_to_index` | array | 需要索引的符号列表 |
| `data.data[].token_separators` | array | 分词分隔符列表 |
| `message` | string | 提示信息 |

### 搜索表命名规则

| 搜索表名称 | 说明 |
|------|------|
| `COLLECTION_NAME_FROM_LIST` | 商品搜索表，{lang} 为语言代码（en/cn/fr 等），default 表示默认语言。**每种语言一个搜索表** |
| `COLLECTION_NAME_FROM_LIST` | 商品图搜索表（用于以图搜图），全店铺一个 |

### fields 字段结构（TypeSense）

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 字段名称 |
| `type` | string | 字段类型：string、int64、int64[]、int32[]、float、float[]、object[]、image（详见下方"字段类型速查表"） |
| `facet` | bool | 是否作为分面（筛选）字段：true 可用于前台筛选/聚合 |
| `index` | bool | 是否建立索引（false 则不可搜索） |
| `optional` | bool | 是否可选（true 表示非必填字段） |
| `sort` | bool | 是否可排序 |
| `infix` | bool | 是否支持中缀搜索 |
| `stem` | bool | 是否词干提取 |
| `locale` | string | 语言区域（如 zh 表示中文分词，空表示默认） |
| `range_index` | bool | 是否范围索引（价格等范围查询） |
| `embed` | object | 向量嵌入配置（仅 embedding 字段）：from（嵌入来源字段）、model_config.model_name（嵌入模型，如 ts/clip-vit-b-p32） |
| `num_dim` | int | 向量维度（如 512） |
| `vec_dist` | string | 向量距离算法（如 cosine） |
| `hnsw_params` | object | HNSW 索引参数：M（最大连接数 16）、ef_construction（构建时搜索宽度 200） |

## 字段类型速查表（商品搜索表）

商品搜索表（`COLLECTION_NAME_FROM_LIST`，以列表接口返回的 `name` 为准）包含以下字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| handle | string | 商品 handle（唯一标识） |
| status | int64 | 商品状态 |
| is_deleted | int64 | 是否删除 |
| type | int64 | 商品类型 |
| spu | string | 商品 SPU |
| title | string | 商品标题（中文搜索表 locale 为 zh，支持中文分词） |
| sub_title | string | 商品副标题 |
| body_html | string | 商品描述 html |
| short_description | string | 商品简短描述 |
| price | float | 商品价格（facet + range_index + sort，支持筛选/范围/排序） |
| compare_at_price | float | 划线价（原价） |
| qty | int64 | 商品库存 |
| availability | int64 | 可用性（facet） |
| final_sale_count | int64 | 最终销量（sort） |
| sale_count | int64 | 销量（sort） |
| virtual_sales_count | int64 | 虚拟销量（sort） |
| collection_ids | int64[] | 所属专辑 ID 数组 |
| vendor | string | 品牌/供应商（facet） |
| tag | int32[] | 商品标签（facet） |
| created_at | int64 | 创建时间（sort） |
| image | string | 商品主图 |
| image2 | string | 商品第二张图 |
| width / height / ratio | string | 主图宽/高/比例 |
| width_2 / height_2 / ratio_2 | string | 第二张图宽/高/比例 |
| image_base64 | image | 商品图 base64（用于生成向量） |
| embedding | float[] | 商品图向量（512 维，cosine 距离，由 image_base64 通过 ts/clip-vit-b-p32 模型嵌入） |
| variants | object[] | 商品规格变体数组 |
| options | object[] | 商品规格选项数组 |
| 规格属性字段 | string[] | 动态字段（facet）：Thickness、Length、Sleeve、Fit Type、Elasticity、Season、Decoration、Pattern Type、Nickline、Pattern、Style、color、size 等，**随商品规格/附加属性变化** |

### 字段类型速查表（商品图搜索表）

商品图搜索表（`COLLECTION_NAME_FROM_LIST`，以列表接口返回的 `name` 为准）包含以下字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| image_base64 | image | 图片 base64 |
| embedding | float[] | 图片向量（512 维，cosine 距离，ts/clip-vit-b-p32 模型） |
| image_type | string | 图片类型 |
| created_at | int64 | 创建时间 |

## 注意

1. 本接口返回的搜索表结构为 **TypeSense collection 结构**，字段定义用于商品数据同步（见 [搜索引擎-数据同步](./add-sync-task.md)）。
2. **每种语言一个商品搜索表**，搜索表名称必须使用列表接口返回的 `name` 字段，调用方不得自行拼接名称；`num_documents` 表示已同步的文档数量。
3. 商品搜索表 `enable_nested_fields` 为 true，商品图搜索表为 false。
4. 规格属性字段（Thickness、color、size 等）为**动态字段**，随店铺商品规格配置变化，可通过 [搜索引擎-商品规格列表](./get-variant-options.md) 获取。
5. 创建搜索表使用 [搜索引擎-商品搜索表-创建](./create-product-collection.md) / [搜索引擎-商品图搜索表-创建](./create-upload-image-collection.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/list-collections' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

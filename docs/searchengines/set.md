# 搜索引擎-保存配置

> 路径：`POST /api/skill/addons-searchengines/set`
> 保存搜索引擎插件的配置信息（typesense 连接配置、文本搜索字段与权重、图片搜索配置、自动同步配置等）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `protocol` | string | 是 | 连接 typesense host 的协议，填写值：http、https，只能填写其中一个 |
| `host` | string | 是 | typesense host，可以是 ip，或者域名地址 |
| `port` | string | 是 | typesense 端口 |
| `api_key` | string | 是 | typesense api 的 key |
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `max_facet_values` | int | 是 | 分面结果数。前台商城搜索页或专辑商品页，侧栏属性过滤每个属性有很多子项值（如 color 属性有 30 个颜色值），通过配置该值（如 20）决定显示的子项值最大数（30 个颜色值只会显示 20 个） |
| `drop_tokens_threshold` | int | 是 | 文字搜索商品最小结果数。当用户输入的关键词过长导致搜索结果不够，就会进行部分关键词删减，直到满足最小的搜索数 |
| `prod_alike_use_imgsearch` | int | 是 | 商品详情页「商品推荐」使用图片搜索推荐：1开启，2关闭 |
| `image_search_max_count` | int | 条件必填 | 商品详情页「商品推荐」数量（通过商品主图进行图片搜索相关商品，返回商品的最大结果数）。当 prod_alike_use_imgsearch 值为 1 的时候有效（必填） |
| `image_vector_search_status` | int | 是 | 商品搜索页「搜索栏」使用图片搜索：1开启，2关闭。开启后前台商城搜索栏顾客可以上传图片进行结果搜索 |
| `image_vector_search_max_count` | int | 条件必填 | 图片搜索商品最大个数（搜索结果页用户上传图片搜索商品，返回商品的最大结果数）。当 image_vector_search_status 值为 1 的时候有效（必填） |
| `product_save_auto_sync` | int | 是 | 商品保存后自动同步数据更新到 Typesense：1开启，2关闭。条件：插件 status 开启 + 本配置开启，商品保存时才将商品数据同步到搜索表；插件 status 关闭则不会同步 |
| `text_search_column_and_weight` | object | 是 | 搜索词&权重。前台关键字搜索，对商品的标题、副标题、商品描述进行搜索，搜索字段对应的权重数字越大权重越高 |
| `text_search_column_and_weight.title` | object | 是 | 商品标题搜索：status（1开启/2关闭）+ weight（搜索权重，title.status 为 1 开启则必填） |
| `text_search_column_and_weight.sub_title` | object | 是 | 商品副标题搜索：status（1开启/2关闭）+ weight（sub_title.status 为 1 开启则必填） |
| `text_search_column_and_weight.body_html` | object | 是 | 商品描述搜索：status（1开启/2关闭）+ weight（body_html.status 为 1 开启则必填） |
| `text_search_column_and_weight.short_description` | object | 是 | 商品列表描述搜索：status（1开启/2关闭）+ weight（short_description.status 为 1 开启则必填） |
| `cloud_type` | int | 是 | 集群模式：1单节点，2集群模式 |
| `load_balancer_type` | int | 条件必填 | 集群-负载平衡器：1开启，2关闭（当 cloud_type 值为 2 集群模式则有效） |
| `nodes` | array | 条件必填 | 集群模式配置-集群节点配置（当 cloud_type 值为 2 集群模式则有效且必填）：每个节点含 host/port/protocol |
| `nearest_node` | object | 条件必填 | 集群模式配置-负载均衡器配置（当 cloud_type 值为 2 集群模式、load_balancer_type 值为 1 开启则有效且必填）：host/port/protocol |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：建议先调用 [搜索引擎-获取配置](./get.md) 获取当前配置，修改后再提交，避免遗漏字段。
2. `image_search_max_count` 为条件必填：仅当 `prod_alike_use_imgsearch` 为 1 时有效。
3. `image_vector_search_max_count` 为条件必填：仅当 `image_vector_search_status` 为 1 时有效。
4. `load_balancer_type` / `nodes` / `nearest_node` 为条件必填：仅当 `cloud_type` 为 2（集群模式）时有效；`nearest_node` 还需 `load_balancer_type` 为 1。
5. `text_search_column_and_weight` 中各字段的 `weight` 为条件必填：仅当对应 `status` 为 1（开启）时必填。
6. `product_save_auto_sync`：需要插件 status 开启 + 本配置开启，商品保存时才同步数据到搜索表。
7. `api_key` 支持直接提交 [搜索引擎-获取配置](./get.md) 返回的脱敏值（如 `Hu52****************22dE`）：当脱敏值与当前 key 匹配时，系统保留原 key；提交新值时则更新。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "protocol": "http",
  "host": "8.218.38.91",
  "port": "8108",
  "api_key": "Hu52****************22dE",
  "status": 1,
  "max_facet_values": 20,
  "drop_tokens_threshold": 30,
  "prod_alike_use_imgsearch": 1,
  "image_vector_search_status": 1,
  "image_search_max_count": 20,
  "image_vector_search_max_count": 35,
  "product_save_auto_sync": 1,
  "text_search_column_and_weight": {
    "title": {
      "status": 1,
      "weight": 3
    },
    "sub_title": {
      "status": 2,
      "weight": 2
    },
    "body_html": {
      "status": 1,
      "weight": 1
    },
    "short_description": {
      "status": 2,
      "weight": 4
    }
  },
  "cloud_type": 1,
  "load_balancer_type": 2,
  "nodes": [
    {
      "host": "11",
      "port": "8108",
      "protocol": "http"
    },
    {
      "host": "22",
      "port": "8108",
      "protocol": "http"
    }
  ],
  "nearest_node": {
    "host": "33",
    "port": "8108",
    "protocol": "http"
  }
}'
```

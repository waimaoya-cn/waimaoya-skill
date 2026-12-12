# 搜索引擎-获取配置

> 路径：`GET /api/skill/addons-searchengines/get`
> 获取搜索引擎插件的配置信息（typesense 连接配置、文本搜索字段与权重、图片搜索配置、自动同步配置等）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "cloud_type": 1,
    "load_balancer_type": 2,
    "nearest_node": {
      "host": "33",
      "port": "8108",
      "protocol": "http"
    },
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
    "protocol": "http",
    "host": "8.218.38.91",
    "port": "8108",
    "api_key": "Hu52****************22dE",
    "max_facet_values": 20,
    "drop_tokens_threshold": 30,
    "prod_alike_use_imgsearch": 1,
    "image_search_max_count": 20,
    "image_vector_search_status": 1,
    "image_vector_search_max_count": 35,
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
    "product_save_auto_sync": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.protocol` | string | 连接 typesense host 的协议：http / https |
| `data.host` | string | typesense host（ip 或域名地址） |
| `data.port` | string | typesense 端口 |
| `data.api_key` | string | typesense api 的 key（脱敏显示） |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.max_facet_values` | int | 分面结果数（侧栏属性过滤每个属性显示的子项最大数） |
| `data.drop_tokens_threshold` | int | 文字搜索商品最小结果数（关键词过长时部分删减直到满足最小搜索数） |
| `data.prod_alike_use_imgsearch` | int | 商品详情页「商品推荐」使用图片搜索推荐：1开启，2关闭 |
| `data.image_search_max_count` | int | 商品详情页「商品推荐」数量（通过商品主图搜索相关商品的最大结果数） |
| `data.image_vector_search_status` | int | 商品搜索页「搜索栏」使用图片搜索：1开启，2关闭 |
| `data.image_vector_search_max_count` | int | 图片搜索商品最大个数（搜索页上传图片搜索的最大结果数） |
| `data.product_save_auto_sync` | int | 商品保存后自动同步数据更新到 Typesense：1开启，2关闭 |
| `data.text_search_column_and_weight` | object | 搜索词&权重：前台关键字搜索的字段配置（title/sub_title/body_html/short_description） |
| `data.text_search_column_and_weight.title` | object | 商品标题搜索：status（1开启/2关闭）+ weight（搜索权重） |
| `data.text_search_column_and_weight.sub_title` | object | 商品副标题搜索：status + weight |
| `data.text_search_column_and_weight.body_html` | object | 商品描述搜索：status + weight |
| `data.text_search_column_and_weight.short_description` | object | 商品列表描述搜索：status + weight |
| `data.cloud_type` | int | 集群模式：1单节点，2集群模式 |
| `data.load_balancer_type` | int | 集群-负载平衡器：1开启，2关闭（cloud_type 为 2 时有效） |
| `data.nodes` | array | 集群模式配置-集群节点配置（cloud_type 为 2 时有效）：host/port/protocol |
| `data.nearest_node` | object | 集群模式配置-负载均衡器配置（cloud_type 为 2 且 load_balancer_type 为 1 时有效）：host/port/protocol |
| `message` | string | 提示信息 |

## 注意

1. `api_key` 返回时脱敏显示（如 `Hu52****************22dE`）。
2. 字段完整说明见 [搜索引擎-保存配置](./set.md) 文档。
3. 保存配置使用 [搜索引擎-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

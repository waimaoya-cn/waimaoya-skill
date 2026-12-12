# 系统-缓存设置-获取

> 路径：`GET /api/skill/system-setting/cache-get`
> 此接口用于获取当前缓存相关配置

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "search_cache_time": 43200,
        "coupon_product_cache_time": 12,
        "short_review_cache_time": 6,
        "cache_mode": 1,
        "page_full_cache": 2,
        "page_full_cache_time": 604800,
        "page_sections_cache": 2,
        "page_sections_cache_time": 604800
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 当前缓存配置数据 |
| `search_cache_time` | int | 搜索页面缓存过期时间，单位秒 |
| `coupon_product_cache_time` | int | 优惠券页缓存过期时间，单位秒 |
| `short_review_cache_time` | int | 评论信息缓存过期时间，单位秒 |
| `cache_mode` | int | 缓存刷新模式。`1` = 自刷新模式，`2` = 手动刷新缓存模式 |
| `page_full_cache` | int | 整页缓存状态。`1` = 开启，`2` = 关闭 |
| `page_full_cache_time` | int | 整页缓存过期时间，单位秒 |
| `page_sections_cache` | int | sections 局部缓存状态。`1` = 开启，`2` = 关闭 |
| `page_sections_cache_time` | int | sections 局部缓存过期时间，单位秒 |

## 注意
1. GET 请求，无需传参
2. 此接口通常用于配合 [系统-缓存设置-保存](./cache_set.md) 使用：先通过本接口获取当前配置，修改后再调用保存接口全量提交

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/cache-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

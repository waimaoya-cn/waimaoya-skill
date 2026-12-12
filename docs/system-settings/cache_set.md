# 系统-缓存设置-保存

> 路径：`POST /api/skill/system-setting/cache-set`
> 此接口用于保存缓存相关配置。这是一个全量保存接口，保存前必须先调用 [系统-缓存设置-获取](./cache_get.md) 获取当前配置，然后修改需要的字段，再将所有字段一并提交保存

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `search_cache_time` | int | 是 | 搜索页面缓存过期时间，单位秒。如 `3600` 代表 1 小时 |
| `coupon_product_cache_time` | int | 是 | 优惠券页缓存过期时间，单位秒。如 `3600` 代表 1 小时 |
| `short_review_cache_time` | int | 是 | 评论信息缓存过期时间，单位秒。如 `3600` 代表 1 小时 |
| `cache_mode` | int | 是 | 缓存刷新模式。`1` = 自刷新模式，`2` = 手动刷新缓存模式 |
| `page_full_cache` | int | 是 | 整页缓存状态。`1` = 开启，`2` = 关闭 |
| `page_full_cache_time` | int | 是 | 整页缓存过期时间，单位秒。如 `604800` 代表 7 天 |
| `page_sections_cache` | int | 是 | sections 局部缓存状态。`1` = 开启，`2` = 关闭 |
| `page_sections_cache_time` | int | 是 | sections 局部缓存过期时间，单位秒。如 `604800` 代表 7 天 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. **这是一个全量保存接口**，所有字段均为必填
2. 保存前必须先调用 [系统-缓存设置-获取](./cache_get.md)  获取当前配置，然后修改需要的字段，再将所有字段一并提交保存
3. 注意：api保存是全量保存，即时您只配置修改一个选项，也要进行全量保存，因此，先通过获取api得到数据，然后进行更改数据，然后进行保存

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-setting/cache-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "search_cache_time": 43200,
    "coupon_product_cache_time": 12,
    "short_review_cache_time": 6,
    "cache_mode": 1,
    "page_full_cache": 2,
    "page_full_cache_time": 604800,
    "page_sections_cache": 2,
    "page_sections_cache_time": 604800
}'
```

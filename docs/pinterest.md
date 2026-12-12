# pinterest插件 (Pinterest)

> 子文档目录：`docs/pinterest/`。
> 插件：Addons Pinterest — Pinterest 广告（Tag 追踪）与 Pinterest Feed（目录 feed + Rss feed）。

## 概念

1. **Pinterest 广告**：仅支持 B2C。配置 Tag ID 后自动对 PageVisit（产品详情）/ AddToCart（加购）/ Checkout（支付成功）js 打点。
2. **目录 feed（Catalog Feed）**：feed_type=3，用于 Pinterest 商品目录。
3. **Rss feed**：feed_type=6，用于 Pinterest RSS 数据源。

## 使用流程

```
广告：ads-get → ads-set（status + tag_id）
目录feed：catalog-feed-list / info → catalog-feed-save（新增不带id；更新带id）→ 生成xml → catalog-feed-delete
Rss feed：rss-feed-list / info → rss-feed-save（同上，含 ttl）→ 生成xml → rss-feed-delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-pinterest/ads-get` | GET | [ads-get](./pinterest/ads-get.md) |
| 保存配置 | `/api/skill/addons-pinterest/ads-set` | POST | [ads-set](./pinterest/ads-set.md) |
| 目录feed-列表 | `/api/skill/addons-pinterest/get-feed-list` | GET | [catalog-feed-list](./pinterest/catalog-feed-list.md) |
| 目录feed-详细 | `/api/skill/addons-pinterest/get-feed-info` | GET | [catalog-feed-info](./pinterest/catalog-feed-info.md) |
| 目录feed-保存 | `/api/skill/addons-pinterest/save-feed` | POST | [catalog-feed-save](./pinterest/catalog-feed-save.md) |
| 目录feed-删除 | `/api/skill/addons-pinterest/delete-feed` | POST | [catalog-feed-delete](./pinterest/catalog-feed-delete.md) |
| Rss feed-列表 | `/api/skill/addons-pinterest/get-rss-feed-list` | GET | [rss-feed-list](./pinterest/rss-feed-list.md) |
| Rss feed-详细 | `/api/skill/addons-pinterest/get-rss-feed-info` | GET | [rss-feed-info](./pinterest/rss-feed-info.md) |
| Rss feed-保存 | `/api/skill/addons-pinterest/save-rss-feed` | POST | [rss-feed-save](./pinterest/rss-feed-save.md) |
| Rss feed-删除 | `/api/skill/addons-pinterest/delete-rss-feed` | POST | [rss-feed-delete](./pinterest/rss-feed-delete.md) |

## 注意事项

1. **仅 B2C**：pinterest 广告不支持 B2B。
2. **feed 保存后需生成 xml**：用 feed 模块生成接口（task）或 auto_update=1 每天自动。
3. `feed_type`（3/6）与 `feed_url` 由系统生成，保存时不提交；Rss feed 的 `feed_currency_code` 固定 USD 不接收。
4. `collection_ids`：save 传数组，list/info 返回 JSON 字符串（回环注意）。
5. `ttl`（Rss feed）默认 1800 分钟，建议 ≥1440（24h）降低爬虫压力。
6. 错误码：102301001（feed id空）/ 102301002（feed 保存失败，message 含具体原因，如缺 feed_title）/ 102301003（feed ids非法）/ 102301004（feed 删除失败，含不存在 id）。
7. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

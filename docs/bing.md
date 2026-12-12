# bing插件 (Bing)

> 子文档目录：`docs/bing/`。
> 插件：Addons Bing — Bing Ads（UET Tag）、微软 Clarity（用户行为分析）、Bing Merchant Center Feed。

## 概念

1. **bing 广告（UET Tag）**：配置 UET Tag ID，开启后 WaiMaoYa 自动 js 打点发送用户行为给 Bing Ads。
2. **bing Clarity**：微软用户行为分析工具（热力图/会话录制），配置完整 Clarity JS 代码即可。
3. **bing feed**：Bing Merchant Center Feed，`feed_type=4`。

## 使用流程

```
广告：ads-get → ads-set（status + uet_tag_id）
Clarity：clarity-get → clarity-set（clarity_status + clarity_code 完整script）
Feed：feed-list / feed-info → feed-save（新增不带id；更新带id）→ 生成xml（feed模块 generate/自动更新）→ feed-delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-bing/ads-get` | GET | [ads-get](./bing/ads-get.md) |
| 保存配置 | `/api/skill/addons-bing/ads-set` | POST | [ads-set](./bing/ads-set.md) |
| Clarity-获取配置 | `/api/skill/addons-bing/clarity-get` | GET | [clarity-get](./bing/clarity-get.md) |
| Clarity-保存配置 | `/api/skill/addons-bing/clarity-set` | POST | [clarity-set](./bing/clarity-set.md) |
| feed-列表 | `/api/skill/addons-bing/get-feed-list` | GET | [feed-list](./bing/feed-list.md) |
| feed-详细 | `/api/skill/addons-bing/get-feed-info` | GET | [feed-info](./bing/feed-info.md) |
| feed-保存 | `/api/skill/addons-bing/save-feed` | POST | [feed-save](./bing/feed-save.md) |
| feed-删除 | `/api/skill/addons-bing/delete-feed` | POST | [feed-delete](./bing/feed-delete.md) |

## 注意事项

1. **ads-set 语义**：status 缺省置 2；uet_tag_id 缺省（空值）保留原配置。
2. **feed 保存后需生成 xml**：用 feed 模块生成接口（task）或 auto_update=1 每天自动。
3. `feed_type` 固定 4、`feed_url` 系统生成；`feed_description`/`feed_country_code` 为返回字段不提交。
4. `shipping_cost` 必填（可为小数）；`collection_ids`：save 传数组，list/info 返回 JSON 字符串。
5. 错误码：102201001（feed id空，实测）/ 102401002（保存失败，如缺feed_title）/ 102401003（ids非法）/ 102401004（删除失败，含不存在id）。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# google插件 (Google)

> 子文档目录：`docs/google/`。
> 插件：Addons Google — Google Analytics（GA）、Google Ads（广告转化）、Google Merchant Center（GMC Feed）。

## 概念

三个能力：

1. **google analysis（GA）**：填写 GA 衡量 id，WaiMaoYa 自动完成 GA 高级电商（Enhanced Ecommerce）js 打点（浏览/加购/下单）。**GA 是必配项**，未配置则 google advertise 不可用。
2. **google advertise（Google Ads）**：配置转化目标（conversions 数组），B2B/B2C 转化目标不同。
3. **google feed（GMC Feed）**：创建 feed 配置并生成 xml 供 Google Merchant Center 使用。**B2B 店铺没有 GMC feed 功能**。

## 使用流程

```
GA：analysis-get → analysis-set（measurement_id）
Ads：advertise-get → advertise-set（conversions，goal 从 advertise-goal-types 选择）
Feed配置：feed-get → feed-set（变体属性映射）
Feed：feed-list / feed-info → feed-save（新增不带id；更新带id）→ 生成xml（feed模块 generate/自动更新）→ feed-delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| analysis-获取配置 | `/api/skill/addons-google/analysis-get` | GET | [analysis-get](./google/analysis-get.md) |
| analysis-保存配置 | `/api/skill/addons-google/analysis-set` | POST | [analysis-set](./google/analysis-set.md) |
| advertise-获取配置 | `/api/skill/addons-google/advertise-get` | GET | [advertise-get](./google/advertise-get.md) |
| advertise-保存配置 | `/api/skill/addons-google/advertise-set` | POST | [advertise-set](./google/advertise-set.md) |
| advertise-Conversion Goal | `/api/skill/addons-google/get-advertise-goal-types` | GET | [advertise-goal-types](./google/advertise-goal-types.md) |
| feed-列表 | `/api/skill/addons-google/get-feed-list` | GET | [feed-list](./google/feed-list.md) |
| feed-详细 | `/api/skill/addons-google/get-feed-info` | GET | [feed-info](./google/feed-info.md) |
| feed-保存 | `/api/skill/addons-google/save-feed` | POST | [feed-save](./google/feed-save.md) |
| feed-删除 | `/api/skill/addons-google/delete-feed` | POST | [feed-delete](./google/feed-delete.md) |
| feed-获取配置 | `/api/skill/addons-google/feed-get` | GET | [feed-get](./google/feed-get.md) |
| feed-保存配置 | `/api/skill/addons-google/feed-set` | POST | [feed-set](./google/feed-set.md) |

## 注意事项

1. **GA 必配**：未配置 measurement_id 时 google advertise 无法使用。
2. **B2B 无 GMC feed 功能**；B2B 广告转化目标仅 inquiry/person/phone/email/whatsapp（B2C 另有 purchase/checkout/cart）。
3. **feed 保存后需生成 xml**：用 feed 模块的生成接口（task 方式）或开启 auto_update=1（每天自动）。
4. `identifier_exists=yes` 时 `default_brand_name` 必填（商品 vendor 优先）。
5. `feed_url`/`feed_zip_url` 为相对路径，需拼接站点 public_url。
6. 错误码：102001001（feed id空）/ 102001002（feed 保存失败，message 含具体原因，如缺字段/无品牌）/ 102001003（feed ids非法）。
7. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

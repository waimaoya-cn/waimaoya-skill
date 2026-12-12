# 订单强化召回-召回活动-保存

> 路径：`POST /api/skill/addons-emailrecall/activities-save`
> 创建或编辑订单强化召回的**召回活动**（全量更新）。召回活动即消息队列组合（多封邮件和短信的集合体），可设置订单匹配条件。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 活动 ID（编辑时传；创建时不传） |
| `status` | int | 是 | 召回活动状态：1开启，2关闭。**活动还没有消息时，status 会被强制设置为 2（关闭），即使提交 status=1 也会被强制改为 2**，保存接口响应会直接返回实际值 2；需先调用 [订单强化召回-召回活动-消息-保存](./activities-message-save.md) 添加消息，再调用本接口将 status 改为 1 开启 |
| `position` | int | 是 | 优先级，填写数字即可，数字越大优先级越高 |
| `name` | string | 是 | 活动名称 |
| `c_country_code` | string | 否 | 指定国家/地区，匹配订单的收货地址中的国家/地区。空字符串代表无限制。获取国家列表通过 [得到国家和省列表](../shop-info/country_list.md) |
| `c_language_code` | string | 否 | 指定语言，匹配订单结账时的网站语言。空字符串代表无限制。获取店铺支持的语言列表 [店铺支持的多语言列表](../shop-info/languages.md) |
| `c_currency_code` | string | 否 | 指定货币，匹配订单的货币。空字符串代表无限制。获取店铺支持的货币列表 [店铺支持的多货币信息](../currency/all-currencies.md) |
| `c_order_amount_min` | number | 否 | 订单价格范围-最低金额。最低金额和最高金额都填写才有效，否则代表不限制订单金额 |
| `c_order_amount_max` | number | 否 | 订单价格范围-最高金额。最低金额和最高金额都填写才有效，否则代表不限制订单金额 |
| `c_order_history_amount_min` | number | 否 | 用户历史已支付订单金额范围-最低金额（用户之前所有历史订单的总金额）。都填写才有效，否则代表不限制 |
| `c_order_history_amount_max` | number | 否 | 用户历史已支付订单金额范围-最高金额。都填写才有效，否则代表不限制 |
| `c_order_history_count_min` | int | 否 | 用户历史支付订单数量范围-最低订单数量（用户所有历史订单的总个数）。都填写才有效，否则代表不限制 |
| `c_order_history_count_max` | int | 否 | 用户历史支付订单数量范围-最高订单数量。都填写才有效，否则代表不限制 |
| `c_throw_order_time_interval` | int | 是 | 弃单时间间隔，当前丢弃的订单和该用户上一个弃单的时间间隔，单位：分钟 |
| `c_order_history_first_create_begin` | string | 否 | 用户首次支付下单时间范围-开始时间（格式：2026-08-03 03:25:59）。都填写才有效，否则代表不限制 |
| `c_order_history_first_create_end` | string | 否 | 用户首次支付下单时间范围-结束时间。都填写才有效，否则代表不限制 |
| `c_order_history_last_create_begin` | string | 否 | 用户最后支付下单时间范围-开始时间。都填写才有效，否则代表不限制 |
| `c_order_history_last_create_end` | string | 否 | 用户最后支付下单时间范围-结束时间。都填写才有效，否则代表不限制 |
| `payment_status` | int | 是 | 订单条件-订单状态：1代表未支付订单，2代表支付中订单 |
| `is_end_pending_order` | int | 是 | 结束已匹配的未支付活动：1代表结束已匹配的未支付活动，2代表不结束。（订单结账页面保存收货地址后匹配一个「未支付」营销活动；订单发起支付后进入状态「支付中」，匹配一个「支付中」营销活动，如果匹配成功，是否结束前面已经匹配的「未支付」营销活动） |
| `c_order_product_type` | int | 是 | 商品适用范围：1订单商品全部包含，2订单商品部分包含，3不限制。**必须传 1/2/3**，传其他值（如 0、4、9）保存会失败，提示 `activities save fail | c_order_product_type error` |
| `c_order_product_ids` | array | 条件必填 | 商品 ID 数组，当 c_order_product_type 为 1 或 2 时填写。注意：后端**不校验**该数组是否为空，传空数组也会保存成功；返回时无商品返回空字符串 `""`，有商品时返回数组 |
| `max_time` | int | 是 | 强制结束天数。创建营销活动后，如果营销活动没有结束，一旦超过最大时间将会被强制结束，必须设置一个大于 0 的值 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 23,
    "name": "342342",
    "position": 1,
    "status": 1,
    "payment_status": 2,
    "is_end_pending_order": 1,
    "c_country_code": "",
    "c_language_code": "",
    "c_currency_code": "",
    "c_order_amount_min": 0,
    "c_order_amount_max": 0,
    "c_order_history_count_min": 0,
    "c_order_history_count_max": 0,
    "c_order_history_amount_min": 0,
    "c_order_history_amount_max": 0,
    "c_order_history_first_create_begin": 0,
    "c_order_history_first_create_end": 0,
    "c_order_history_last_create_begin": 0,
    "c_order_history_last_create_end": 0,
    "c_throw_order_time_interval": 1,
    "c_order_product_type": 3,
    "c_order_product_ids": "",
    "max_time": 30
  },
  "message": "success"
}
```

> 说明：创建时不传 `id`（或传 0）；编辑时传 `id` 并提交全量字段。`shop_id`、`type`、`created_at`、`updated_at` 为返回字段，无需提交（`type` 由后端根据活动消息自动确定，提交也会被忽略）。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的活动数据 |
| `message` | string | 提示信息 |

## 注意

1. **创建活动强制关闭**：创建活动时（活动还没有消息）status 会被强制设置为 2（关闭），即使提交 status=1 也会被强制改为 2，**保存接口响应直接返回实际值 2（与详情接口一致）**。需先调用 [订单强化召回-召回活动-消息-保存](./activities-message-save.md) 添加消息，再调用本接口将 status 改为 1 开启（开启状态的活动提交 status=1，保存接口与详情接口均返回 1）。
2. 本接口为**全量更新**：编辑时建议先调用 [订单强化召回-召回活动-详情](./activities-info.md) 获取完整数据，修改后再提交。
3. **金额/数量/时间范围条件均为成对有效**：如 c_order_amount_min 和 c_order_amount_max 都填写才有效，否则代表不限制。
4. `c_order_product_ids` 为条件必填：仅当 c_order_product_type 为 1（全部包含）或 2（部分包含）时填写商品 ID 数组。后端不校验数组是否为空，传空数组也会保存成功；返回时无商品返回空字符串 `""`，有商品时返回数组。
5. `max_time` 强制结束天数必须设置一个大于 0 的值。
6. 活动与消息是一对多关系：一个召回活动包含多个消息，各个消息按照不同的时间自动发送邮件或短信。
7. **枚举值行为**：`payment_status`、`is_end_pending_order` 不校验，传 9 也会原样保存；`c_order_product_type` 校验严格，只接受 1/2/3，传其他值保存失败；`status` 在活动没有消息时强制存储为 2。**`type` 已不是本接口的提交字段**，提交会被忽略，活动类型由后端根据活动消息自动确定（新数据固定为 0，旧数据中可能出现 1/2/3）。
8. **错误码**：保存失败时返回的业务错误码为 `105401002`（如 name 为空、max_time 必须大于 0），返回格式 `{"code":105401002,"data":[],"message":"activities save fail | ..."}`。
9. **编码**：请求 JSON 中含中文时，请确保以 UTF-8 编码发送（如 curl 的 `--data-raw` 需配合 UTF-8 终端或文件），否则中文可能被错误存储。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/activities-save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 2,
  "position": 1,
  "name": "API 测试活动",
  "c_country_code": "",
  "c_language_code": "",
  "c_currency_code": "",
  "c_order_amount_min": "",
  "c_order_amount_max": "",
  "c_order_history_amount_min": "",
  "c_order_history_amount_max": "",
  "c_order_history_count_min": "",
  "c_order_history_count_max": "",
  "c_throw_order_time_interval": 1,
  "c_order_history_first_create_begin": "",
  "c_order_history_first_create_end": "",
  "c_order_history_last_create_begin": "",
  "c_order_history_last_create_end": "",
  "payment_status": 2,
  "is_end_pending_order": 1,
  "c_order_product_type": 3,
  "c_order_product_ids": [],
  "max_time": 30
}'
```

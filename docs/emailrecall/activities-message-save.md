# 订单强化召回-召回活动-消息-保存

> 路径：`POST /api/skill/addons-emailrecall/save-activities-message`
> 创建或编辑订单强化召回的**活动消息**（全量更新）。一个召回活动包含多个消息（邮件/短信），各个消息按照不同的时间自动发送。

## 请求参数

> post 字段**仅支持**以下 11 个字段：`id`、`name`、`activities_id`、`c_date_time_type`、`c_date_time`、`c_activities_email_opened`、`type`、`template_id`、`is_send_end_activities`、`coupon_code`、`discount`。提交其他字段（如 `shop_id`、`created_at`、`updated_at` 等）**会被忽略**：`shop_id` 由后端自动获取，`created_at` / `updated_at` 由后端生成（仅在返回结果中出现，无需提交）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 消息 ID：创建则不填写，更新则必填 |
| `name` | string | 是 | 消息名称 |
| `activities_id` | int | 是 | 活动 ID，通过 [订单强化召回-召回活动-列表](./activities-list.md)、[订单强化召回-召回活动-详情](./activities-info.md) 得到活动 ID（召回活动和消息是一对多关系：一个召回活动包含多个消息，各个消息按照不同的时间进行自动发送邮件或短信） |
| `c_date_time_type` | int | 是 | 时间间隔类型：1代表距离订单创建时间，2代表距离订单更新时间。与 c_date_time 搭配使用 |
| `c_date_time` | int | 是 | 时间间隔，单位：分钟。当 c_date_time_type 为 1，含义为：订单匹配当前营销活动后，该消息发送的条件是订单创建后多长时间进行发送；当 c_date_time_type 为 2，含义为：订单更新后多长时间进行该消息的发送 |
| `c_activities_email_opened` | int | 是 | 消息条件：1已参与活动，2未参与活动，3无限制。详细说明：一个订单匹配一个营销活动，一个营销活动由多个邮件消息和多个短信消息组成。系统可以追踪邮件是否打开（目前只能追踪邮件是否打开，无法追踪短信是否打开），当顾客打开过营销活动的任意一封邮件，都将视为已参与活动顾客；如果客户没有打开过营销活动的任意一封邮件，都将视为未参与活动的顾客 |
| `type` | int | 是 | 消息类型：1邮件类型，2短信类型 |
| `template_id` | int | 是 | 消息模版 ID，通过 [订单强化召回-消息模版-下拉条列表](./message-template-select-list.md) 获取 |
| `is_send_end_activities` | int | 是 | 是否结束活动：1代表消息发送后结束营销活动，2代表消息发送后不结束营销活动（营销活动结束，就意味着该召回活动结束，不会再发送消息邮件短信等） |
| `coupon_code` | string | 否 | 优惠券券码，通过 [优惠券-列表-已激活列表](../coupon/active-list.md) 获取。说明：需要先创建优惠券，选择优惠券后，用户通过邮件或短信的 url 打开链接，优惠券将在前台商城订单结账页面自动生效。也可以在消息模板中通过变量获取优惠券码字符串（详细参看消息模板编辑页面右侧的模板变量信息） |
| `discount` | number | 否 | 优惠金额（或优惠比例，可含 % 后缀，如 `33% OFF`）。保存后可以在消息模板中通过变量获取优惠券码字符串（详细参看消息模板编辑页面右侧的模板变量信息） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 32,
    "shop_id": 15,
    "name": "342332423",
    "activities_id": 25,
    "c_date_time_type": 2,
    "c_date_time": 60,
    "c_activities_email_opened": 3,
    "type": 1,
    "template_id": 14,
    "coupon_code": "AUTO",
    "discount": "2121213231",
    "is_send_end_activities": 2,
    "created_at": "2026-08-07 11:22:00",
    "updated_at": "2026-08-07 11:52:55"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的消息数据（与提交内容一致） |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：post 的字段都是必填（id 除外：创建不填、更新必填）。编辑时建议先调用 [订单强化召回-召回活动-消息-详情](./activities-message-info.md) 获取完整数据，修改后再提交。
2. **创建活动强制关闭逻辑**：创建召回活动时（活动还没有消息）status 会被强制设置为 2（关闭），即使提交 status=1 也会被强制改为 2，且保存接口响应直接返回实际值 2。需要先调用本接口添加消息，消息添加后再调用 [订单强化召回-召回活动-保存](./activities-save.md) 将 status 改为 1 开启，保证开启的活动至少有一个活动消息。
3. `c_date_time_type` 与 `c_date_time` 搭配使用：1 距离订单创建时间 / 2 距离订单更新时间，单位分钟。
4. `c_activities_email_opened` 消息条件：1已参与活动（打开过任意一封邮件）、2未参与活动（没打开过任意一封邮件）、3无限制。
5. `coupon_code` / `discount` 绑定优惠券：用户通过邮件或短信的 url 打开链接，优惠券将在前台商城订单结账页面自动生效。
6. **字段校验**：`name` 不能为空；`activities_id` 必须存在（否则返回 `activities is not exist`）；`template_id` 必须存在（否则返回 `template_id is not exist`）；`c_date_time_type` 只能是 1/2、`c_activities_email_opened` 只能是 1/2/3、`is_send_end_activities` 只能是 1/2（否则返回 `... is not correct`）。注意：接口**不校验**消息类型与模版类型是否匹配（如邮件消息绑定短信模版也能保存成功），请调用方自行校验。
7. **错误码**：保存失败时返回的业务错误码为 `105401007`，返回格式 `{"code":105401007,"data":[],"message":"message save fail   ..."}`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/save-activities-message' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "name": "342332423",
  "activities_id": 25,
  "c_date_time_type": 2,
  "c_date_time": 60,
  "c_activities_email_opened": 3,
  "type": 1,
  "template_id": 14,
  "is_send_end_activities": 2,
  "coupon_code": "AUTO",
  "discount": 20,
  "id": 32
}'
```

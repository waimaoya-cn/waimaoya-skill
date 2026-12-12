# 顾客-创建

> 路径：`POST /api/skill/customer/create-customer`
> 此接口用于创建一个新客户

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `email` | string | 是 | 客户邮箱 |
| `first_name` | string | 否 | 名（不传时为空字符串） |
| `last_name` | string | 否 | 姓（不传时为空字符串） |
| `phone` | string | 否 | 手机号 |
| `accepts_marketing` | int | 否 | 邮件订阅状态。`1` = 接受营销邮件，`2` = 拒绝营销邮件。默认 `2` |
| `note` | string | 否 | 客户备注 |
| `customervip_id` | int | 否 | 会员等级 ID，不传时默认为 `0` |
| `payafteruse_status` | int | 否 | 先用后付状态。`1` = 先用后付客户，`2` = 非先用后付客户 |
| `payafteruse_level` | int | 否 | 先用后付额度等级 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "email": "customer@example.com",
        "first_name": "张",
        "last_name": "三",
        "status": 5,
        "note": "",
        "phone": "+358 13133333333",
        "accepts_marketing": 1,
        "customervip_id": 0,
        "created_at": "2026-05-25 11:35:16",
        "updated_at": "2026-05-25 11:35:16",
        "id": 574
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 创建后的客户详情 |
| `id` | int | 新创建的客户 ID |
| `shop_id` | int | 店铺 ID |
| `email` | string | 客户邮箱 |
| `first_name` | string | 名 |
| `last_name` | string | 姓 |
| `status` | int | 客户状态。`5` = 后台创建待激活 |
| `note` | string | 客户备注，初始为空 |
| `phone` | string | 手机号 |
| `accepts_marketing` | int | 邮件订阅状态。`1` = 接受营销邮件，`2` = 拒绝营销邮件 |
| `customervip_id` | int | 会员等级 ID。新创建客户为 `0` |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意
1. `email` 为必填；`first_name`、`last_name` 选填（不传时为空字符串）
2. 后台创建的客户 `status` 为 `5`（后台创建待激活状态）
3. 新创建的客户 `customervip_id` 默认为 `0`，`note` 为空
4. `payafteruse_status` 和 `payafteruse_level` 仅在安装了先用后付插件时有效
5. 邮箱重复时会创建失败

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/customer/create-customer' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "last_name": "三",
    "first_name": "张",
    "email": "customer@example.com",
    "phone": "+358 13133333333",
    "accepts_marketing": 1,
    "payafteruse_status": 2,
    "payafteruse_level": 1
}'
```

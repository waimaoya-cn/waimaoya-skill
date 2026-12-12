# 顾客-更新

> 路径：`POST /api/skill/customer/update-customer`
> 此接口用于更新指定客户的信息。`email` 和 `status` 不可通过此接口修改

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 客户 ID |
| `first_name` | string | 否 | 名 |
| `last_name` | string | 否 | 姓 |
| `phone` | string | 否 | 手机号 |
| `email` | string | 否 | 客户邮箱（邮箱注册类型的客户不可修改；手机号注册类型的客户可修改） |
| `accepts_marketing` | int | 否 | 邮件订阅状态。`1` = 接受营销邮件，`2` = 拒绝营销邮件 |
| `note` | string | 否 | 客户备注 |
| `customervip_id` | int | 否 | 会员等级 ID。传空字符串 `""` 表示不修改 |
| `payafteruse_status` | int | 否 | 先用后付状态。`1` = 先用后付客户，`2` = 非先用后付客户 |
| `payafteruse_level` | int | 否 | 先用后付额度等级 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 574,
        "shop_id": 15,
        "email": "customer@example.com",
        "first_name": "张",
        "last_name": "三",
        "note": "",
        "phone": "+358 13133333333",
        "created_at": "2026-05-25 11:35:16",
        "updated_at": "2026-05-25 11:37:57",
        "accepts_marketing": 1,
        "customervip_id": 0
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 更新后的客户详情 |
| `id` | int | 客户 ID |
| `shop_id` | int | 店铺 ID |
| `email` | string | 客户邮箱（不可更新，仅返回当前值） |
| `first_name` | string | 名 |
| `last_name` | string | 姓 |
| `note` | string | 客户备注 |
| `phone` | string | 手机号 |
| `accepts_marketing` | int | 邮件订阅状态。`1` = 接受营销邮件，`2` = 拒绝营销邮件 |
| `customervip_id` | int | 会员等级 ID |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间（更新成功后自动刷新） |

## 注意
1. `id` 为必填，其余字段均为选填
2. **全量更新**：本接口会整体覆盖顾客信息，未传的字段会被重置为空/默认值。建议先通过 [顾客-详细](./info.md) 获取完整数据，修改后全量提交
3. `email` 和 `status` 不可通过此接口更新
4. `customervip_id` 传空字符串 `""` 时不会被修改
5. `payafteruse_status` 和 `payafteruse_level` 仅在安装了先用后付插件时有效

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/customer/update-customer' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 574,
    "first_name": "张",
    "last_name": "三",
    "phone": "+358 13133333333",
    "accepts_marketing": 1,
    "payafteruse_status": 2,
    "payafteruse_level": 1
}'
```

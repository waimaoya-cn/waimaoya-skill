# 插件：消息通知-邮件分类

> 路径：`GET /api/skill/addons-notice/get-email-categorys`
> 获取系统预设的邮件模板分类列表，用于区分不同类型的消息通知类别。分类 `type` 值对应 [消息通知-邮件模版-列表](./theme-list.md) 中的 `category` 字段。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "type": 1,
            "label": "订单通知",
            "cn": "订单通知",
            "tw": "訂單通知",
            "en": "Order Notification"
        },
        {
            "type": 2,
            "label": "顾客信息",
            "cn": "顾客信息",
            "tw": "顧客資訊",
            "en": "Customer Info"
        },
        {
            "type": 3,
            "label": "营销策略",
            "cn": "营销策略",
            "tw": "行銷策略",
            "en": "Marketing"
        },
        {
            "type": 4,
            "label": "商家邮件",
            "cn": "商家邮件",
            "tw": "商家郵件",
            "en": "Merchant email"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data[].type` | int | 分类 ID。`1` 订单通知，`2` 顾客信息，`3` 营销策略，`4` 商家邮件 |
| `data[].label` | string | 分类标签（默认值） |
| `data[].cn` | string | 分类中文名称 |
| `data[].tw` | string | 分类繁体中文名称 |
| `data[].en` | string | 分类英文名称 |

## 分类枚举

| type | 分类 | 说明 |
|------|------|------|
| `1` | 订单通知 | 订单相关的通知邮件模板 |
| `2` | 顾客信息 | 发送给顾客的信息类邮件模板 |
| `3` | 营销策略 | 营销相关的邮件模板 |
| `4` | 商家邮件 | 发送给商家的通知邮件模板 |

## 注意

1. 分类 `type` 值对应 [消息通知-邮件模版-列表](./theme-list.md) 中的 `category` 字段。
2. 邮件类型枚举见 [消息通知-邮件类型](./types.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/get-email-categorys' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

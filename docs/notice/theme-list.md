# 消息通知-邮件模版-列表

> 路径：`GET /api/skill/addons-notice/list`
> 获取店铺当前消息通知的邮件模板列表。每条记录包含模板基本信息、所属分类和类型、邮件主题与 HTML 内容等。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 3754,
            "shop_id": 15,
            "status": 1,
            "lang_code": "default",
            "type": 1,
            "category": 2,
            "subject": "Customer account confirmation",
            "body_html": "<table ...>...</table>",
            "note": "客户使用邮箱注册账号成功后，会给客户发送一封注册成功的邮件",
            "created_at": "2025-12-30 09:56:03",
            "updated_at": "2025-12-30 09:56:03"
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
| `data[].id` | int | 邮件模板记录 ID |
| `data[].shop_id` | int | 店铺 ID |
| `data[].status` | int | 状态：`1` 启用，`2` 禁用 |
| `data[].lang_code` | string | 语言代码，`default` 表示默认语言 |
| `data[].type` | int | 邮件类型 ID，对应 [消息通知-邮件类型](./types.md) 中的 `type` |
| `data[].category` | int | 邮件分类 ID，对应 [消息通知-邮件分类](./categorys.md) 中的 `type` |
| `data[].subject` | string | 邮件主题（支持模板变量） |
| `data[].body_html` | string | 邮件 HTML 正文（支持模板变量） |
| `data[].note` | string | 备注说明 |
| `data[].created_at` | string | 创建时间 |
| `data[].updated_at` | string | 更新时间 |

## 模板列表

| 类型(type) | 分类(category) | 邮件主题 |
|-----------|---------------|----------|
| 1-欢迎新注册会员 | 2-顾客信息 | Customer account confirmation |
| 2-忘记密码邮件 | 2-顾客信息 | Customer account password reset |
| 15-订单支付处理中 | 1-订单通知 | Order payment processing |
| 3-用户订单提交 | 1-订单通知 | Order confirmed |
| 4-用户contacts邮件 | 2-顾客信息 | Thank You for Your Message |
| 5-发货通知 | 1-订单通知 | Order Shipped |
| 6-收货通知 | 1-订单通知 | Order Delivered |
| 7-订单取消 | 1-订单通知 | Order Canceled |
| 8-订单退款 | 1-订单通知 | Order Refunded |
| 9-未完成订单召回 | 3-营销策略 | You left items in your cart |
| 10-游客邮箱验证码登录 | 2-顾客信息 | View history orders |
| 12-商家订单邮件 | 4-商家邮件 | Merchant Order confirmed |
| 13-商品说明文件下载 | 3-营销策略 | Download file |
| 14-邮件订阅 | 2-顾客信息 | Newsletter |
| 11-用户询价邮件 | 2-顾客信息 | Thank You for Your Inquiry |
| 16-先用后付-账单邮件 | 1-订单通知 | Invoice is ready |

## 字段关联关系

| 本接口字段 | 关联接口 | 关联字段 |
|-----------|----------|----------|
| `category` | [消息通知-邮件分类](./categorys.md) | `data[].type` |
| `type` | [消息通知-邮件类型](./types.md) | `data[].type` |

> `category` 和 `type` 是两套独立的枚举体系，互不关联。例如同一邮件类型可归属不同分类，同一分类下也有多种邮件类型。

## 注意

1. `type` 为邮件类型 ID，枚举见 [消息通知-邮件类型](./types.md)。
2. `category` 为邮件分类 ID，枚举见 [消息通知-邮件分类](./categorys.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

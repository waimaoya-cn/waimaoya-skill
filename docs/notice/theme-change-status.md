# 消息通知-邮件模版-更改状态

> 路径：`POST /api/skill/addons-notice/change-status`
> 修改指定邮件模版的启用/禁用状态。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 邮件模版 ID，通过 [消息通知-邮件模版-列表](./theme-list.md) 获取 |
| `status` | int | 是 | 状态：`1` 开启，`2` 关闭 |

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]` |

## 注意

1. `id` 为邮件模版 ID，通过 [消息通知-邮件模版-列表](./theme-list.md) 获取。
2. 修改状态后，可通过 [消息通知-邮件模版-列表](./theme-list.md) 查看最新状态。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id":3910,"status":2}'
```

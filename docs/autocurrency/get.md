# 访客国家货币弹窗-获取配置

> 路径：`GET /api/skill/addons-autocurrency/get`
> 获取访客国家货币弹窗插件的配置信息（状态、触发页面、延迟时间、下次弹窗时间）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 2,
    "target_page_value": [
      "search",
      "collection",
      "product",
      "home"
    ],
    "popup_delay": 3,
    "expire_days": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 插件状态：1开启，2关闭 |
| `data.target_page_value` | array | 触发页面，顾客访问这些页面触发访客国家货币弹窗，通过 [访客国家货币弹窗-页面类型](./page-types.md) 获取页面类型列表 |
| `data.popup_delay` | int | 延迟弹窗时间，单位：秒。顾客第一次访问，页面加载完成后，延迟多少秒后，再弹窗 |
| `data.expire_days` | int | 下次弹窗时间，用户关闭弹窗后，下次什么时候继续弹窗，也就是间隔多少天 |
| `message` | string | 提示信息 |

## 注意

1. 您的网站必须套了 cf（Cloudflare）该功能才会生效，否则无法使用。
2. 保存配置使用 [访客国家货币弹窗-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-autocurrency/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

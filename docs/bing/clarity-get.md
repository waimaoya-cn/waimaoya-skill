# bing-Clarity-获取配置

> 路径：`GET /api/skill/addons-bing/clarity-get`
> 获取 bing Clarity（微软 Clarity 用户行为分析）配置（开启状态、Clarity JS 代码）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "clarity_status": 1,
    "clarity_code": "<script type=\"text/javascript\"> (function(c,l,a,r,i,t,y){ c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}; t=l.createElement(r);t.async=1;t.src=\"https://www.clarity.ms/tag/\"+i; y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, \"clarity\", \"script\", \"omilh03rmx\");</script>"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | Clarity 配置 |
| `data.clarity_status` | int | 开启状态：1开启，2关闭 |
| `data.clarity_code` | string | Clarity JS 代码 |
| `message` | string | 提示信息 |

## 注意
1. Microsoft Clarity 是微软提供的用户行为分析工具，可记录用户点击、滚动、表单填写等行为（热力图、会话录制）。
2. 保存配置使用 [bing-Clarity-保存配置](./clarity-set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-bing/clarity-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

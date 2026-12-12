# 在线聊天-获取配置

> 路径：`GET /api/skill/addons-livechat/get`
> 获取在线聊天插件的配置信息（开启状态、第三方聊天工具的 js 代码）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 2,
    "js_code": "<script>(function() {var _53code = document.createElement(\"script\");_53code.src = \"https://tb.53kf.com/code/code/3de9d0bf8ccfc68b18b62d7357c525cb3/1\";var s = document.getElementsByTagName(\"script\")[0]; s.parentNode.insertBefore(_53code, s);})();</script>"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.js_code` | string | 在线聊天的 js 代码（完整代码，含外层 `<script>` 标签） |
| `message` | string | 提示信息 |

## 注意

1. `js_code` 为第三方聊天工具（如 53KF）提供的完整 js 代码，包含外层 `<script>` 标签。
2. 保存配置使用 [在线聊天-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-livechat/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

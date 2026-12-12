# 在线聊天-保存配置

> 路径：`POST /api/skill/addons-livechat/set`
> 保存在线聊天插件的配置信息（开启状态、第三方聊天工具的 js 代码）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `js_code` | string | 是 | 在线聊天的 js 代码（完整代码，含外层 `<script>` 标签） |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. `status` 缺省时会被置为 2（关闭），`js_code` 缺省时会被**清除**（置为空）。请务必完整提交 `status` 与 `js_code`，并建议先调用 [获取配置](./get.md) 查询当前内容，避免误关闭插件或丢失聊天代码。
2. `js_code` 需填写**完整的 js 代码**（含外层 `<script>` 标签），从第三方聊天工具获取。
3. 开启插件（status 传 1）后，前台商城自动加载该 js，显示在线聊天入口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-livechat/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 2,
  "js_code": "<script>(function() {var _53code = document.createElement(\"script\");_53code.src = \"https://tb.53kf.com/code/code/3de9d0bf8ccfc68b18b62d7357c525cb3/1\";var s = document.getElementsByTagName(\"script\")[0]; s.parentNode.insertBefore(_53code, s);})();</script>"
}'
```

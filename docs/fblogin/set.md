# facebook登录-保存配置

> 路径：`POST /api/skill/addons-fblogin/set`
> 保存 Facebook 登录插件的配置信息（开启状态、Facebook App ID）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `app_id` | string | 是 | Facebook 应用的 App ID |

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

1. 本接口保存时**未提交的字段保持原值**（缺省字段时接口返回成功，空请求体不会修改任何配置）；建议先调用 [获取配置](./get.md) 获取当前配置，修改后再提交。
2. `app_id` 为 Facebook 应用的 App ID，需在 Facebook 开发者平台创建应用后获取。
3. 开启插件（status 传 1）后，前台商城用户中心显示"Facebook 登录"入口，用户可通过 Facebook 账号直接登录。
4. `status`、`app_id` 缺省时接口返回成功且保持原值（服务端非强制校验）；二者为插件运行必需配置，建议始终显式提交。
5. **0 值/空字符串不会被保存**：字段传 `0` 或空字符串时接口不报错，但该字段不会被更新（保留原值）。例如 `status` 传 `0`、`app_id` 传空字符串时均保持原值。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-fblogin/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "app_id": "9200316746708316",
  "status": 1
}'
```

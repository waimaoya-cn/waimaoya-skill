# google登录-获取配置

> 路径：`GET /api/skill/addons-googlelogin/get`
> 获取 google 登录插件的配置信息（开启状态、Google OAuth Client ID、脱敏后的 Client Secret）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "client_id": "380372364773-i68lf0mc1l31hq12k54mk32tji3gddpu.apps.googleusercontent.com",
    "client_secret": "GOCSPX-AsI***************Z_-00_MsJV"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭（未配置时默认 2） |
| `data.client_id` | string | Google OAuth Client ID |
| `data.client_secret` | string | Google OAuth Client Secret（**脱敏值**，非完整密钥） |
| `message` | string | 提示信息 |

## 注意

1. `client_secret` 为脱敏后的值：保留前 10 位与后 10 位，中间以 `*` 代替；若密钥长度不超过 20 位，则全部以 `*` 代替。
2. 保存配置使用 [google登录-保存配置](./set.md) 接口；将获取到的脱敏值原样回传即可保留原密钥，不会覆盖。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-googlelogin/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

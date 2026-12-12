# google登录-保存配置

> 路径：`POST /api/skill/addons-googlelogin/set`
> 保存 google 登录插件的配置信息（开启状态、Google OAuth Client ID、Client Secret）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `client_id` | string | 是 | Google OAuth Client ID |
| `client_secret` | string | 是 | Google OAuth Client Secret。回传获取接口返回的脱敏值（含 `*`）时保留原密钥；填写新值（不含 `*`）时覆盖原密钥 |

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

1. 本接口为**全量覆盖**：建议先调用 [google登录-获取配置](./get.md) 获取当前配置，修改后再提交，避免遗漏字段。
2. `client_secret` 脱敏回传规则：未修改密钥时，直接使用获取接口返回的脱敏值（含 `*`）回传即可，系统会保留原密钥；需要更换密钥时，填写新值（不含 `*`）。
3. 使用本插件 API 需要店铺已启用 googlelogin 插件（未启用时接口返回 10000014 插件无权限）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-googlelogin/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "client_id": "380372364773-i68lf0mc1l31hq12k54mk32tji3gddpu.apps.googleusercontent.com",
  "client_secret": "GOCSPX-AsI***************Z_-00_MsJV"
}'
```

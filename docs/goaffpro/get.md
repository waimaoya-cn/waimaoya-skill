# GOAFFPRO-获取配置

> 路径：`GET /api/skill/addons-goaffpro/get`
> 获取 GOAFFPRO 插件配置（开启状态、公钥）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": "1",
    "public_key": "123321"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | GOAFFPRO 配置 |
| `data.status` | string | 开启状态：1开启，2关闭 |
| `data.public_key` | string | 公钥 |
| `message` | string | 提示信息 |

## 注意
1. `public_key` 为 Goaffpro 公钥（在 Goaffpro 平台获取）。
2. 保存配置使用 [GOAFFPRO-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-goaffpro/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# ShareASale-获取配置

> 路径：`GET /api/skill/addons-shareasale/get`
> 获取 ShareASale 插件配置（开启状态、商户 ID）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "merchant_id": "136928"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | ShareASale 配置 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.merchant_id` | string | 商户 ID |
| `message` | string | 提示信息 |

## 注意
1. `merchant_id` 为 ShareASale 商户 ID（在 ShareASale 平台注册成为商家后获取）。
2. 保存配置使用 [ShareASale-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-shareasale/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

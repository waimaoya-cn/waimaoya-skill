# tiktok-获取配置

> 路径：`GET /api/skill/addons-tiktok/get`
> 获取 tiktok 像素配置（开启状态、开发者模式、像素 ID）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "pix_id": "CF111H3C77UCCRP8R550",
    "dev_mode": 1
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | tiktok 像素配置 |
| `data.status` | int | tiktok 开启状态：1开启，2关闭 |
| `data.pix_id` | string | 像素（Pixel ID） |
| `data.dev_mode` | int | 开发者模式：1开启，2关闭 |
| `message` | string | 提示信息 |

## 注意
1. `pix_id` 为 tiktok 像素 ID，用于 tiktok 事件追踪。
2. 保存配置使用 [tiktok-保存配置](./set.md) 接口。
3. 未配置时返回默认值：`status` 为 2（关闭）、`dev_mode` 为 2（关闭）、`pix_id` 为空字符串。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-tiktok/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

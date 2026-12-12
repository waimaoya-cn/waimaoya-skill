# bing-获取配置

> 路径：`GET /api/skill/addons-bing/ads-get`
> 获取 bing 广告配置（开启状态、UET Tag ID）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "uet_tag_id": "187058004"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | bing 广告配置 |
| `data.status` | int | bing 开启状态：1开启，2关闭 |
| `data.uet_tag_id` | string | bing UET Tag ID |
| `message` | string | 提示信息 |

## 注意
1. 未配置时返回默认值：`status` 为 2（关闭）、`uet_tag_id` 为空字符串。
2. 保存配置使用 [bing-保存配置](./ads-set.md) 接口。
3. 开启后（`status=1`），WaiMaoYa 对独立站进行 Js 打点，将用户行为数据发送给 Bing Ads。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-bing/ads-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

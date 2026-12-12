# bing-保存配置

> 路径：`POST /api/skill/addons-bing/ads-set`
> 保存 bing 广告配置（开启状态、UET Tag ID）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | bing 开启状态：1开启，2关闭 |
| `uet_tag_id` | string | 是 | bing UET Tag ID |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. 请完整提交 `status` 与 `uet_tag_id`：`status` 缺省时按 2（关闭）保存；`uet_tag_id` 缺省（空值）时保留原配置，不会覆盖。
2. 开启后（`status=1`），WaiMaoYa 对独立站进行 Js 打点，将用户行为数据发送给 Bing Ads。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-bing/ads-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "uet_tag_id": "187058004"
}'
```

## 补充说明（实测/建议）
1. **按字段语义（实测确认）**：`status` 缺省按 2 保存；`uet_tag_id` 缺省（空值）时**保留原配置**不覆盖；开启后自动 js 打点。
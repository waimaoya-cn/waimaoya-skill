# 图片格式转webp-保存配置

> 路径：`POST /api/skill/addons-imagetowebp/set`
> 保存图片格式转 webp 插件的配置信息（自动转换开关、图片质量）。两个参数均必填。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `auto_status` | int | 是 | 上传图片自动转 webp 开启状态：1开启，2关闭 |
| `quality` | int | 是 | 图片质量，范围：10-100，数字越大，质量越高（体积越大），可在输入框直接输入数字，也可以下拉条选择 |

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
1. `auto_status`、`quality` 均为必填。
2. `quality` 有效范围为 10-100；超出该范围（≤0 或 >100）时，接口会将其重置为默认值 90。
3. 开启自动转换后（`auto_status=1`），上传 png、jpg 格式的图片将自动转换成 webp 格式。
4. 如果你开启了 Cloudflare Pro 的图片自动转 webp，建议不要同时开启本插件的自动转换功能（详见 [插件：图片格式转webp](../imagetowebp.md) 的 Cloudflare Pro 注意事项）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-imagetowebp/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "auto_status": 2,
  "quality": 87
}'
```

## 补充说明（实测/建议）
1. 如果你开启了 Cloudflare Pro 的图片自动转 webp，建议不要同时开启本插件的自动转换功能（详见 插件：图片格式转webp 的 Cloudflare Pro 注意事项）。
2. 如果你开启了 Cloudflare Pro 的图片自动转 webp，建议不要同时开启本插件的自动转换功能（详见 [插件：图片格式转webp](../imagetowebp.md) 的 Cloudflare Pro 注意事项）。
3. **⚠️ 全量覆盖（实测确认）**：只传 auto_status 时，quality 会被重置为默认 90；两个字段必须一起传。
4. `quality` 越界（≤0 或 >100）会被重置为默认 90（实测确认）。
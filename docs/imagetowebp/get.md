# 图片格式转webp-获取配置

> 路径：`GET /api/skill/addons-imagetowebp/get`
> 获取图片格式转 webp 插件的配置信息（自动转换开关、图片质量）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "auto_status": 2,
    "quality": 87
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.auto_status` | int | 上传图片自动转 webp 开启状态：1开启，2关闭 |
| `data.quality` | int | 图片质量，范围：10-100，数字越大，质量越高（体积越大），可在输入框直接输入数字，也可以下拉条选择 |
| `message` | string | 提示信息 |

## 注意
1. `quality` 有效范围为 10-100。
2. 保存配置使用 [图片格式转webp-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-imagetowebp/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

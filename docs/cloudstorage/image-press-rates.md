# 云存储-图片压缩比率

> 路径：`GET /api/skill/addons-cloudstorage/get-image-press-rates`
> 获取图片压缩比率下拉列表（1~10），保存配置时 storage_image_press_rate 使用该值。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "1": 1,
    "2": 2,
    "3": 3,
    "4": 4,
    "5": 5,
    "6": 6,
    "7": 7,
    "8": 8,
    "9": 9,
    "10": 10
  },
  "message": "success"
}
```

## 返回字段
data 为对象，键值对表示图片压缩比率：
| 字段 | 类型 | 说明 |
|------|------|------|
| `1 ~ 10` | int | 图片压缩比率，可选值为 1 到 10（key 和 value 相同），保存配置时 storage_image_press_rate 使用该值 |

## 注意
1. 该接口用于 [云存储-保存配置](./set.md) 中获取图片压缩比率下拉列表数据。
2. 图片压缩比率仅在 storage_type 为 2（独立存储）时配置。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cloudstorage/get-image-press-rates' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

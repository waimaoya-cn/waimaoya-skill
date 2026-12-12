# 获取国际电话区号列表

> 路径：`GET /api/skill/base/get-phone-codes`
> 此接口用于获取系统支持的国际电话区号列表

## 请求参数

GET 请求，无需传参。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "phone_code": "86",
            "name": "+86(中国大陆)"
        },
        {
            "phone_code": "1",
            "name": "+1(美国)"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 电话区号列表 |
| `phone_code` | string | 国际电话区号，如 `"86"` |
| `name` | string | 区号与对应国家/地区的中文名称，如 `"+86(中国大陆)"` |

## 注意

1. 本接口无需传参，直接调用即可返回系统支持的国际电话区号列表。
2. 返回的 `phone_code` 为国际电话区号（如 `86`），`name` 为区号与对应国家/地区的中文名称。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base/get-phone-codes' \
--header 'skill-access-token: {your-skill-access-token}'
```

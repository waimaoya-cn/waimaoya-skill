# 得到网站时区列表

> 路径：`POST /api/skill/base/get-timezone-list`
> 此接口用于获取系统支持的时区列表

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "key": "Pacific/Kwajalein",
            "label": "(GMT-12:00) International Date Line West"
        },
        {
            "key": "Asia/Hong_Kong",
            "label": "(GMT+08:00) Shanghai"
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
| `data` | array | 时区列表 |
| `key` | string | 时区标识（PHP 时区格式），用于系统设置中传入 `timezone` 参数 |
| `label` | string | 时区显示名称，包含 GMT 偏移量和地区标识 |

## 注意
1. POST 请求，无需传参
2. `key` 即为设置 `timezone` 参数时使用的值

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base/get-timezone-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

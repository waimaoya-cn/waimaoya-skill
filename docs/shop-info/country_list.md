# 得到国家和省列表

> 路径：`GET /api/skill/base/get-country-list`
> 此接口用于获取系统支持的国家列表及省份数据，用于订单结账页收货地址的国家/省份选择

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 1,
            "code": "AF",
            "name": "Afghanistan",
            "provinces": []
        },
        {
            "id": 43,
            "code": "CN",
            "name": "China",
            "provinces": [
                {
                    "id": 88,
                    "code": "AH",
                    "name": "AnHui",
                    "country_code": "CN"
                }
            ]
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
| `data` | array | 国家列表 |
| `id` | int | 国家记录 ID |
| `code` | string | 国家代码（ISO 3166-1 alpha-2），用于国家设置中 `countrys` 和 `sorts` 参数 |
| `name` | string | 国家名称（英文） |
| `provinces` | array | 省份/州列表，无省份时为空数组 `[]` |
| `id` | int | 省份记录 ID |
| `code` | string | 省份代码 |
| `name` | string | 省份名称（英文） |
| `country_code` | string | 所属国家代码 |

## 注意
1. GET 请求，无需传参

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base/get-country-list' \
--header 'skill-access-token: {your-skill-access-token}'
```

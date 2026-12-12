# 得到欧洲国家简码列表

> 路径：`GET /api/skill/base/get-europe-country-codes`
> 此接口用于获取欧洲国家的代码及中文名称列表

## 请求参数

GET 请求，无需传参。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "countrys": [
            {
                "code": "FR",
                "cn_name": "法国"
            },
            {
                "code": "DE",
                "cn_name": "德国"
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |
| `countrys` | array | 欧洲国家列表 |
| `code` | string | 国家代码（ISO 3166-1 alpha-2） |
| `cn_name` | string | 国家中文名称 |

## 注意

1. 本接口无需传参，直接调用即可返回欧洲国家的代码及中文名称列表。
2. 返回的 `code` 为 ISO 3166-1 alpha-2 国家代码（如 `FR`、`DE`）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base/get-europe-country-codes' \
--header 'skill-access-token: {your-skill-access-token}'
```

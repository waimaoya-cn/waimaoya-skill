# 屏蔽国家访问-获取配置

> 路径：`GET /api/skill/addons-blockaccess/get`
> 获取屏蔽国家访问插件的配置信息（开启状态、屏蔽的国家列表）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "block_country_codes": [
      "JP"
    ]
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.block_country_codes` | array | 屏蔽的国家代码数组（如 `["JP"]` 代表屏蔽日本） |
| `message` | string | 提示信息 |

## 注意
1. 国家代码为 ISO 国家代码（如 JP=日本）。
2. 本接口与 [屏蔽国家访问-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置，在返回结果的基础上修改需要调整的字段，再调用保存配置接口保存，不建议跳过获取配置直接调用保存配置接口。
3. 如果插件从未设置过屏蔽国家列表，`block_country_codes` 可能返回空字符串 `""`；设置过后返回国家代码数组。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-blockaccess/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

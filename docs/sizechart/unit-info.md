# 尺码表-单位-详细

> 路径：`GET /api/skill/addons-sizechart/get-sizechart`
> 获取「尺码表」插件的单位类型（长度、重量、体积）以及每种单位类型下包含的详细单位列表。用于尺码表创建、更新时，选择单位类型（`units_type`）、默认单位（`units_default`）、切换单位（`units_conversion`）。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "types": [
            {
                "text": "长度",
                "code": "length"
            },
            {
                "text": "重量",
                "code": "weight"
            },
            {
                "text": "体积",
                "code": "volume"
            }
        ],
        "details": {
            "length": [
                {
                    "text": "米",
                    "code": "m"
                },
                {
                    "text": "厘米",
                    "code": "cm"
                },
                {
                    "text": "英尺",
                    "code": "ft"
                },
                {
                    "text": "英寸",
                    "code": "in"
                },
                {
                    "text": "毫米",
                    "code": "mm"
                }
            ],
            "volume": [
                {
                    "text": "升",
                    "code": "l"
                },
                {
                    "text": "英制加仑",
                    "code": "uk gal"
                },
                {
                    "text": "美制加仑",
                    "code": "us gal"
                },
                {
                    "text": "美制液体盎司",
                    "code": "us oz"
                },
                {
                    "text": "英制液体盎司",
                    "code": "uk oz"
                },
                {
                    "text": "毫升",
                    "code": "ml"
                }
            ],
            "weight": [
                {
                    "text": "千克",
                    "code": "kg"
                },
                {
                    "text": "磅",
                    "code": "lb"
                },
                {
                    "text": "盎司",
                    "code": "oz"
                },
                {
                    "text": "克",
                    "code": "g"
                },
                {
                    "text": "毫克",
                    "code": "μg"
                }
            ]
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.types` | Array | 单位类型列表 |
| `data.types[].text` | String | 单位类型的文字描述，如：长度、重量、体积 |
| `data.types[].code` | String | 单位类型的唯一值 code，如：`length`、`weight`、`volume` |
| `data.details` | Object | 计量的不同单位，key 值对应 `types` 里面的 `code` 的值，譬如：`length`、`volume`、`weight` |
| `data.details.length` | Array | 长度单位列表 |
| `data.details.weight` | Array | 重量单位列表 |
| `data.details.volume` | Array | 体积单位列表 |
| `data.details.{type}[].text` | String | 单位的文字描述，如：米、厘米、千克 |
| `data.details.{type}[].code` | String | 单位的唯一值 code，如：`m`、`cm`、`kg` |

## 注意
1. `types`：单位类型，`code` 是单位的唯一值 code。
2. `details`：计量的不同单位，key 值对应 `types` 里面的 `code` 的值，譬如：`length`、`volume`、`weight`。
3. 该接口用于尺码表创建、更新时选择单位：
   - `units_type`（单位类型）从 `types` 中选择，如 `length`
   - `units_default`（默认单位）、`units_conversion`（切换单位）从 `details` 中对应类型下的单位列表中选择
4. 单位之间的转换比率信息，通过 [尺码表-单位-转换比率](./unit-ratio.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-sizechart/get-sizechart' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

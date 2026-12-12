# google advertise-保存配置

> 路径：`POST /api/skill/addons-google/advertise-set`
> 保存 Google Ads 广告转化配置（conversions 转化目标数组，必填）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `conversions` | array | 是 | 广告转化目标数组（必填） |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `conversions[].conversion_id` | string | 是 | Conversion ID |
| `conversions[].conversion_label` | string | 是 | Conversion Label |
| `conversions[].conversion_goal` | string | 是 | Conversion Goal，下拉条格式，通过 [google advertise-Conversion Goal](./advertise-goal-types.md) 获取数据后选择一个 |

> 说明：下面每一个子项都是必填。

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

> 配置 Google ads 之前，必须配置 GA（google analysis），否则 google advertise 将无法使用！

1. `conversions` 为广告转化目标数组，必填；数组中的每个子项（conversion_id、conversion_label、conversion_goal）都是必填。
2. `conversion_goal` 需要从 [google advertise-Conversion Goal](./advertise-goal-types.md) 返回的 code 中选择。
3. **配置 Google ads 之前，必须配置 GA（google analysis），否则 google advertise 将无法使用**。
4. 保存前建议先调用 [google advertise-获取配置](./advertise-get.md) 接口获取当前转化配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-google/advertise-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "conversions": [
    {
      "conversion_id": "AW-1019036495",
      "conversion_label": "Yjp2CMGtlYEYEM-G9eUD",
      "conversion_goal": "purchase"
    },
    {
      "conversion_goal": "cart",
      "conversion_id": "AW-1019036495",
      "conversion_label": "zSIOCKWvlYEYEM-G9eUD"
    },
    {
      "conversion_goal": "checkout",
      "conversion_id": "AW-1019036495",
      "conversion_label": "IQNQCKivlYEYEM-G9eUD"
    },
    {
      "conversion_goal": "person",
      "conversion_id": "AW-1019036495",
      "conversion_label": "22222"
    },
    {
      "conversion_goal": "inquiry",
      "conversion_id": "AW-1019036495",
      "conversion_label": "33333"
    },
    {
      "conversion_goal": "email",
      "conversion_id": "AW-1019036495",
      "conversion_label": "44444"
    }
  ]
}'
```

## 补充说明（实测/建议）
1. 保存前建议先调用 [google advertise-获取配置](./advertise-get.md) 接口获取当前转化配置，在此基础上修改后提交。
2. **⚠️ conversions 子项 API 不校验（实测）**：缺 conversion_goal 等字段也能保存成功，请按完整结构提交（conversion_id/label/goal 均传）。
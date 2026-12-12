# google feed-获取配置

> 路径：`GET /api/skill/addons-google/feed-get`
> 获取 Google Merchant Center（GMC）feed 的变体属性配置（google 支持的规格属性与店铺变体属性名称的对应关系）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "certification_status": 2,
    "color": [
      "颜色",
      "カラー"
    ],
    "size": [
      "尺码",
      "サイズ"
    ],
    "pattern": "",
    "material": "",
    "age_group": "",
    "gender": [
      "gender"
    ]
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | feed 变体属性配置 |
| `data.certification_status` | int | 是否显示能效等级：1是，2否（设置能效等级不显示后，「商品编辑页」及「google feed 编辑页」将会隐藏该配置项） |
| `data.color` | array | 颜色属性对应的店铺变体属性名称数组 |
| `data.size` | array | 尺寸属性对应的店铺变体属性名称数组 |
| `data.pattern` | array | 图案属性对应的店铺变体属性名称数组 |
| `data.material` | array | 材料属性对应的店铺变体属性名称数组 |
| `data.age_group` | array | 年龄组属性对应的店铺变体属性名称数组 |
| `data.gender` | array | 性别属性对应的店铺变体属性名称数组 |
| `message` | string | 提示信息 |

## 注意
1. google 对变体属性支持的有限，支持的规格属性为：颜色[color]、图案[pattern]、材料[material]、年龄组[age_group]、性别[gender]、尺寸[size]。
2. 该配置用于将店铺的变体属性名称映射到 google 支持的规格属性（如店铺的"颜色"、"カラー"属性映射到 google 的 color）。如果您的商品规格是英语 color，可以直接识别；如果是其他语言（如中文：颜色、日文：カラー），系统将无法识别，需要在此设置对应关系，映射后将在 feed 中写入对应的 `<g:xxx>` 标签（如 `<g:color>プラック</g:color>`）。
3. 本接口与 [google feed-保存配置](./feed-set.md) 接口配对使用：先调用本接口获取当前配置，修改后再调用保存配置接口保存。
4. 未设置对应关系时，对应字段返回空字符串 `""`；设置后返回字符串数组。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-google/feed-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

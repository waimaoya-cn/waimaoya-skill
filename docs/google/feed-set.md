# google feed-保存配置

> 路径：`POST /api/skill/addons-google/feed-set`
> 保存 Google Merchant Center（GMC）feed 的变体属性配置（google 支持的规格属性与店铺变体属性名称的对应关系）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `certification_status` | int | 是 | 是否显示能效等级：1是，2否（设置能效等级不显示后，「商品编辑页」及「google feed 编辑页」将会隐藏该配置项） |
| `color` | array | 是 | 颜色属性对应的店铺变体属性名称数组，如 `["颜色", "カラー"]` |
| `size` | array | 是 | 尺寸属性对应的店铺变体属性名称数组，如 `["尺码", "サイズ"]` |
| `pattern` | array | 否 | 图案属性对应的店铺变体属性名称数组 |
| `material` | array | 否 | 材料属性对应的店铺变体属性名称数组 |
| `age_group` | array | 否 | 年龄组属性对应的店铺变体属性名称数组 |
| `gender` | array | 否 | 性别属性对应的店铺变体属性名称数组 |

### 属性映射逻辑说明

google 支持的规格属性为：**颜色[color]、图案[pattern]、材料[material]、年龄组[age_group]、性别[gender]、尺寸[size]**。

如果您的商品规格是英语 color，那么可以直接识别；如果是其他的语言，譬如中文：颜色，日文：カラー，那么系统将无法识别这是 color 规格属性。因此您在这里可以设置一下对应关系：

- 譬如，color 行里面填写：`颜色`、`カラー`，那么当商品的规格名称为颜色或者カラー的时候，那么将在 feed 中写入 `<g:color>プラック</g:color>`。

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
1. google 对变体属性支持的有限，支持的规格属性为：颜色[color]、图案[pattern]、材料[material]、年龄组[age_group]、性别[gender]、尺寸[size]。
2. 该配置用于将店铺的变体属性名称映射到 google 支持的规格属性（如店铺的"颜色"、"カラー"属性映射到 google 的 color）。映射后，商品规格名称匹配时将在 feed 中写入对应的 `<g:xxx>` 标签。
3. 建议先通过 [google feed-获取配置](./feed-get.md) 获取当前配置，在此基础上修改后提交。
4. B2B 店铺没有 GMC feed 功能。
5. `pattern`、`material`、`age_group` 为可选属性映射，不设置时无需传递（传空字符串 `""` 表示不设置）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-google/feed-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "certification_status": 2,
  "color": ["颜色", "カラー"],
  "pattern": "",
  "material": "",
  "age_group": "",
  "gender": ["gender"],
  "size": ["尺码", "サイズ"]
}'
```

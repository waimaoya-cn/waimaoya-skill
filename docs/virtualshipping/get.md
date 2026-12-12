# 虚拟物流-获取配置

> 路径：`GET /api/skill/addons-virtualshipping/get`
> 获取虚拟物流插件的状态、模块标题、最新节点图标颜色配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "title": {
      "name": "Progress of product",
      "lang_params": {
        "fi": "Tavaroiden edistyminen",
        "ja": "貨物の進展",
        "lo": "ກ່ຽວ ກັບ ກ່ຽວ ກັບ ເດືອນ",
        "cn": "货物进展",
        "id": "Kemajuan kargo",
        "sv": "Varoutveckling",
        "pl": "Postęp towarów",
        "en": "Progress of Goods"
      }
    },
    "icon_color_type": 2,
    "icon_color_value": "#E42D08"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.status` | int | 插件状态，1开启，2关闭 |
| `data.title` | object | 虚拟物流模块标题，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `data.icon_color_type` | int | 最新节点图标颜色类型：1默认，2自定义 |
| `data.icon_color_value` | string | 最新节点图标自定义颜色（icon_color_type 值为 2 时有效），如 `#E42D08` |
| `message` | string | 提示信息 |
| `name` | string | 默认文字 |
| `lang_params` | object | 多语言翻译对象（如 cn / en / ja / de / fr 等） |

## 注意
1. `status` 为插件总开关：1 开启，2 关闭。
2. `title` 的 `lang_params` 多语言翻译对象，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `icon_color_value` 仅在 `icon_color_type` 值为 2（自定义颜色）时有效。
4. 本接口与 [虚拟物流-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置，修改后再调用保存配置接口保存。
5. 未配置过时，`title` 返回空字符串 `""`；配置后返回对象。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-virtualshipping/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

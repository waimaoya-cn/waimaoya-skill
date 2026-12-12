# 虚拟物流-保存配置

> 路径：`POST /api/skill/addons-virtualshipping/set`
> 保存虚拟物流插件的状态、模块标题、最新节点图标颜色配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 虚拟物流插件开启状态：1开启，2关闭 |
| `title` | object | 是 | 虚拟物流模块标题，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `icon_color_type` | int | 是 | 最新节点图标颜色类型：1默认，2自定义 |
| `icon_color_value` | string | 条件必填 | 最新节点图标自定义颜色，`icon_color_type` 值为 2 时必填且有效 |
| `name` | string | 是 | 默认文字 |
| `lang_params` | object | 否 | 多语言翻译对象（如 cn / en / ja / de / fr 等） |

### icon_color_value 说明

设置订单虚拟物流中**最新节点的图标颜色**，用于与其他节点做视觉区分。推荐默认色（黑色）或用绿色进行自定义（色值 `#0CE88C`）。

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
| `data` | array | 空数组，保存成功 |
| `message` | string | 提示信息 |

## 注意
1. `status` 为插件总开关：1 开启，2 关闭。
2. `title` 的 `lang_params` 多语言翻译对象，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `icon_color_value` 仅在 `icon_color_type` 值为 2（自定义颜色）时必填且有效。
4. 建议先调用 [虚拟物流-获取配置](./get.md) 接口获取当前配置，在此基础上修改后保存。
5. 保存配置后，可进入前台商城，在账户中心订单详情页查看虚拟物流效果。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-virtualshipping/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
}'
```

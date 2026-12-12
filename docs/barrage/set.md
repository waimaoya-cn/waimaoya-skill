# 商品购买弹幕-保存配置

> 路径：`POST /api/skill/addons-barrage/set`
> 保存商品购买弹幕插件的配置信息。**全部参数必填**。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `duration` | int | 是 | 弹幕持续时间（秒） |
| `interval_time` | int | 是 | 间隔时间（弹幕切换，秒） |
| `background_transparency` | int | 是 | 背景透明，百分比 |
| `customer_type` | int | 是 | 顾客来源：1真实顾客，2真实顾客+虚拟顾客，3虚拟顾客 |
| `customers` | array | 是 | 商品购买弹幕顾客信息（虚拟顾客列表），可为空数组 |
| `customers[].name` | string | 是 | 顾客姓名 |
| `customers[].country_code` | string | 是 | 国家代码 |
| `purchase_copywriting` | object | 是 | 购买文案，多语言字段 |
| `purchase_copywriting.name` | string | 是 | 购买文案默认语言内容，支持 `{{name}}` 占位符（顾客姓名） |
| `purchase_copywriting.language` | object | 否 | 多语言参数，key 为语言代码 |
| `color_type` | int | 是 | 自定义样式类型：1默认，2自定义 |
| `background_color` | string | 是 | 背景色（十六进制色值，如 `#29A6F9`） |
| `text_color` | string | 是 | 文字颜色（十六进制色值，如 `#FFFFFF`） |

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

1. **全部参数必填**。
2. `color_type` 请传整数：1 默认样式，2 自定义样式。
3. 建议先调用 [商品购买弹幕-获取配置](./get.md) 接口获取当前配置，在此基础上修改后保存。
4. 购买文案支持 `{{name}}` 占位符，展示时会替换为顾客姓名。
5. `customers` 顾客列表在 `customer_type=1`（真实顾客）时可为空数组，系统自动使用真实购买记录；`customer_type=2`（真实+虚拟）或 `3`（虚拟）时可配置虚拟顾客信息。
6. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-barrage/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "duration": 5,
  "interval_time": 3,
  "background_transparency": 50,
  "customer_type": 2,
  "customers": [],
  "purchase_copywriting": {
    "name": "{{name}} bought this item",
    "language": {}
  },
  "color_type": 1,
  "background_color": "#000000",
  "text_color": "#FFFFFF"
}'
```

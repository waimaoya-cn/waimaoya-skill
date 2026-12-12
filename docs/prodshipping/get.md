# 商品详情页运费-获取配置

> 路径：`GET /api/skill/addons-prodshipping/get`
> 获取商品详情页运费插件的基础配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "shipping_status": 1,
    "shipping_show_type": 2,
    "icon_type": 1,
    "icon_value": "icon-lunchuan",
    "url": "https://www.baidu.com",
    "diy_color": {
      "primary_color": "#288aeb",
      "label_color": "#000000",
      "text_color": "#666666",
      "background_color": "#f9f9f9",
      "border_color": "#dddddd"
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.status` | int | 插件开启状态，1开启，2关闭 |
| `data.shipping_status` | int | 运费计算状态，1开启，2关闭。关闭后，将不显示运费的计算 |
| `data.shipping_show_type` | int | 运费匹配规则：1代表优先匹配金额最小的运费，2按照运费设置的优先级依次匹配 |
| `data.icon_type` | int | 图标类型：1代表常用图标 |
| `data.icon_value` | string | 具体的 icon 图标名称，可填写的值：icon-jiaotongyunshu、icon-lunchuan、icon-feiji、icon-huoche、icon-shandian、icon-jiaofu，只能是这 6 个值中的其中一个 |
| `data.url` | string | 跳转链接 |
| `data.diy_color` | object | 风格颜色，详见下方说明 |
| `message` | string | 提示信息 |
| `primary_color` | string | 主要文字颜色 |
| `label_color` | string | 标题颜色 |
| `text_color` | string | 描述文字颜色 |
| `background_color` | string | 背景色 |
| `border_color` | string | 分割线颜色 |

## 附加表格（枚举/配置）

| 图标值 | 含义 |
|--------|------|
| icon-jiaotongyunshu | 汽车运输 |
| icon-lunchuan | 轮船运输 |
| icon-feiji | 飞机运输 |
| icon-huoche | 铁路运输 |
| icon-shandian | 极速运输 |
| icon-jiaofu | 货物代发 |

## 注意
1. `status` 为插件总开关：1 开启，2 关闭。
2. `shipping_status` 为运费计算开关：关闭后，将不显示运费的计算。
3. `shipping_show_type` 为运费匹配规则：1 优先匹配金额最小的运费；2 按照运费设置的优先级依次匹配。
4. `icon_value` 只能是 6 个固定值之一：icon-jiaotongyunshu、icon-lunchuan、icon-feiji、icon-huoche、icon-shandian、icon-jiaofu。
5. `url` 为跳转链接：跳转完整链接请输入 http:// 或 https:// 开头；站内跳转时链接必须以 / 开头（譬如 /product/xxxx、/coupon/xxxxx）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodshipping/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

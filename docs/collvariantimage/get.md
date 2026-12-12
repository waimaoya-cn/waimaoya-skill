# 专辑规格主图-获取配置

> 路径：`GET /api/skill/addons-collvariantimage/get`
> 获取专辑规格主图插件的开启状态，以及「URL参数指定规格图」「商品规格图显示」两个功能的开启状态。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "url_image_status": 1,
    "variant_image_status": 1
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.status` | int | 专辑规格主图插件开启状态，1开启，2关闭 |
| `data.url_image_status` | int | URL参数指定规格图，1开启，2关闭 |
| `data.variant_image_status` | int | 商品规格图显示，1开启，2关闭 |
| `message` | string | 提示信息 |

## 注意
1. `status` 为插件总开关：1 开启，2 关闭。
2. `url_image_status` 开启后，前台商城「商品专辑页」通过 url 参数（譬如 `?mycolor=red`），显示商品属性名为 color、属性值为 red 的商品规格图。
3. `variant_image_status` 开启后，商品专辑及专辑列表页面，显示规格图切换按钮。
4. 从未保存过配置时，三个字段均返回默认值 2（关闭）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-collvariantimage/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

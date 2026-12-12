# 专辑规格主图-保存配置

> 路径：`POST /api/skill/addons-collvariantimage/set`
> 保存专辑规格主图插件的开启状态，以及「URL参数指定规格图」「商品规格图显示」两个功能的开启状态。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 专辑规格主图插件开启状态，1开启，2关闭 |
| `url_image_status` | int | 是 | URL参数指定规格图，1开启，2关闭。前台商城「商品专辑页」通过 url 参数（譬如 `?mycolor=red`），显示商品属性名为 color、属性值为 red 的商品规格图 |
| `variant_image_status` | int | 是 | 商品规格图显示，1开启，2关闭。商品专辑及专辑列表页面，显示规格图切换按钮 |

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
| `data` | array | 返回数据，保存成功后为空数组 |
| `message` | string | 提示信息 |

## 注意
1. 3 个参数均为必填：`status`（插件总开关）、`url_image_status`（URL参数指定规格图）、`variant_image_status`（商品规格图显示）。
2. 三个字段均仅支持 1（开启）或 2（关闭）。
3. `url_image_status` 开启后，规格名为 color 时使用 `?mycolor=值` 的参数格式；规格名带空格时（如 `dress color`），需要将空格转换成下划线（如 `?mydress_color=moss_green`）。
4. `variant_image_status` 开启后，前台商品列表底部显示规格图：商品专辑页面显示商品列表部分，商品如果存在多规格，并设置了规格主图，那么在商品下面将显示多个规格图或者色卡块，点击后商品图片将会切换；切换后点击商品进入详情页，URL 中会带上规格 id（variant），自动选中对应规格，保证前后展示一致。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-collvariantimage/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "url_image_status": 1,
  "variant_image_status": 1
}'
```

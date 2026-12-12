# 商品规格多图-获取配置

> 路径：`GET /api/skill/addons-variantmutilimage/get`
> 获取「商品规格多图」插件的配置信息。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 插件：商品规格多图，开启状态，`1` 开启，`2` 关闭 |

## 注意
1. 本 API 与 [商品规格多图-保存配置](./set.md) 配对使用，获取配置后可修改参数再调用保存配置接口提交。
2. 插件功能说明：开启后，多规格商品，规格部分，您可以在商家端后台，商品编辑页面，给每个规格设置一组图，譬如：红色规格设置多个红色的图片，蓝色规格变体，设置多个蓝色图片。设置后，在前台商城，商品详情页，当点击红色规格变体，则显示的组图为后台设置的红色规格的多个图片，而不是所有的图片。
3. 当商品为多规格商品，每个规格有自己的一套图，譬如：礼服，那么就可以开启商品规格多图，这样前台商城，商品详情页，将有更好的展示效果。前提是，您需要为该商品的每个规格都设置一套图；如果规格没有设置图片，那么将显示所有的商品图。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-variantmutilimage/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

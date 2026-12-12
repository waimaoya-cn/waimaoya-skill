# 商品规格图片-获取配置

> 路径：`GET /api/skill/addons-variantimage/get`
> 获取「商品规格图片」插件的配置信息。该插件适用于多规格商品，可将商品的规格属性（例如服装的颜色规格）以图片的形式展示在前台商城。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "default_show": 2,
        "variant_names": [
            "aaaa",
            "size"
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 插件开启状态，`1` 开启，`2` 关闭 |
| `data.default_show` | int | 前台商城商品详情页的规格展示方式：`1` 展示文字，`2` 展示图片，`3` 默认配置（沿用插件全局配置）。例如勾选图片形式后，商品的第一个规格将以图片形式展示，这种方式比较适合服装商品的颜色规格等 |
| `data.variant_names` | array | 变体名称数组，与 `default_show` 配合使用，决定哪些规格以图片形式展示 |

## 注意
1. 本 API 与 [商品规格图片-保存配置](./set.md) 配对使用，获取配置后可修改参数，再调用保存配置接口提交。
2. `variant_names` 与 `default_show` 配合使用的规则（前提：商品为多规格商品，且每个规格都设置了图片）：
   - 当 `default_show` 为 `2`（展示图片）且 `variant_names` 为空时：商品的第一个规格变体以图片形式展示，其他规格以文字形式展示
   - 当 `default_show` 为 `2`（展示图片）且 `variant_names` 不为空时：规格名称存在于 `variant_names` 中的，以图片形式展示；不存在的，以文字形式展示
   - 当 `default_show` 为 `1`（展示文字）时：商品规格以文本形式显示
   - 当 `default_show` 为 `3`（默认配置）时：沿用插件全局配置的显示方式

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-variantimage/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

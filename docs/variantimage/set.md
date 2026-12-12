# 商品规格图片-保存配置

> 路径：`POST /api/skill/addons-variantimage/set`
> 保存「商品规格图片」插件的配置信息。该插件适用于多规格商品，可将商品的规格属性（例如服装的颜色规格）以图片的形式展示在前台商城。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开启状态，`1` 开启，`2` 关闭 |
| `default_show` | int | 是 | 前台商城商品详情页的规格展示方式：`1` 展示文字，`2` 展示图片，`3` 默认配置（沿用插件全局配置）。例如勾选图片形式后，商品的第一个规格将以图片形式展示，这种方式比较适合服装商品的颜色规格等 |
| `variant_names` | array | 否 | 变体名称数组，与 `default_show` 配合使用，决定哪些规格以图片形式展示 |

### variant_names 说明

`variant_names` 与 `default_show` 配合使用的规则（前提：商品为多规格商品，且每个规格都设置了图片）：

- 当 `default_show` 为 `2`（展示图片）且 `variant_names` 为空时：商品的第一个规格变体以图片形式展示，其他规格以文字形式展示
- 当 `default_show` 为 `2`（展示图片）且 `variant_names` 不为空时：规格名称存在于 `variant_names` 中的，以图片形式展示；不存在的，以文字形式展示
- 当 `default_show` 为 `1`（展示文字）时：商品规格以文本形式显示
- 当 `default_show` 为 `3`（默认配置）时：沿用插件全局配置的显示方式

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 保存成功时返回空数组 `[]` |

## 注意
1. 本 API 与 [商品规格图片-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. 插件生效前提：店铺已安装并开启「商品规格图片」插件；商品必须为多规格商品，且商品变体已勾选图片。
3. `default_show` 取值说明：
   - `1` 展示文字：商品规格以文本形式显示
   - `2` 展示图片：商品规格以图片形式显示
   - `3` 默认配置：沿用插件全局配置的显示方式

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-variantimage/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "default_show": 2,
    "variant_names": [
        "aaaa",
        "size"
    ]
}'
```

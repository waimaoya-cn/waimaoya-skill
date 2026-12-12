# WaiMaoYa-插件-商品组-自定义商品选项名称

> 路径：`POST /api/skill/addons-prodgroup/update-title`
> 为商品组中已关联的商品设置自定义简短标题。前台商城商品详情页的商品组 UI 版块将使用该标题显示（类似于商品规格属性的子项名称，如"红色"、"蓝色"），点击后即可切换到该商品组下的其他商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 商品组-商品关联记录 ID。通过 [商品组-商品列表](./product-list.md) 返回值中的 `id` 字段获取 |
| `title` | Object | 是 | 自定义简短标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译（key 为语言 code，如 `cn`、`en`）。前台商城商品详情页以类似规格子项（如颜色：红色/蓝色）的方式显示该文字，**字符长度建议在 20 个字符以内** |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 空数组 |

## 注意
1. `id` 是商品组-商品关联记录的 ID（非商品 ID `product_id`），通过 [商品组-商品列表](./product-list.md) 返回值中的 `id` 字段获取。
2. 商品必须先通过 [商品组-添加商品](./add-product.md) 加入商品组后才能设置自定义标题。
3. 自定义标题为多语言格式，`name` 为默认语言值，`lang_params` 中的 key 为语言 code（如 `cn`、`en`、`fr` 等）。
4. 系统语言 code 列表通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
5. 设置后的标题可通过 [商品组-商品列表](./product-list.md) 的 `title` 字段查看。
6. 标题长度建议在 20 个字符以内，与商品规格属性子项名称类似（如"Black"、"S"、"100ml"），保证前台商城商品详情页展示效果。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodgroup/update-title' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 29, "title": {"name": "Fiber Optic", "lang_params": {"cn": "Fiber Optic中文"}}}'
```

## 补充说明（实测/建议）
1. 标题长度建议在 20 个字符以内，与商品规格属性子项名称类似（如"Black"、"S"、"100ml"），保证前台商城商品详情页展示效果。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `title` | Object | 是 | 自定义简短标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译（key 为语言 code，如 `cn`、`en`）。前台商城商品详情页以类似规格子项（如颜色：红色/蓝色）的方式显示该文字，**字符长度建议在 20 个字符以内** |
| `title` | Object | 是 | 多语言简短标题 `{name, lang_params}`，建议 **≤20 字符** |
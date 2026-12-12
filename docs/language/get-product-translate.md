# 多语言-获取商品翻译

> 路径：`GET /api/skill/addons-language/get-product-translate`

## 用途

一次性获取指定商品的全部翻译数据（商品多语言编辑入口）。返回 6 组数据，对应三个保存接口：

| 组 | 返回字段 | 保存接口 |
|------|------|------|
| 商品主体 | `product_data` + `product_translate` | [保存商品翻译](./save-product-translate.md) |
| 变体 Option（规格名） | `product_options_data` + `product_options_translate` | [保存商品Option翻译](./save-option-translate.md) |
| 变体 Item（规格值） | `product_option_items_data` + `product_option_items_translate` | [保存商品Item翻译](./save-option-item-translate.md) |

## 请求参数 (Query String)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `product_id` | int | 是 | 商品 ID |

## 请求示例

```bash
node scripts/proxy/api-call.js GET "/api/skill/addons-language/get-product-translate?product_id=7150"
```

## 响应要点

- `product_data`：默认语言主体字段（title/sub_title/body_html/meta_title/meta_keywords/meta_description/feed_title/feed_description）。
- `product_translate`：数组，各语言主体翻译（`lang_code` + 8 个翻译字段）。
- `product_options_data`：Option 原始值数组；`product_options_translate`：按语言简码为 key 的对象，每项 `{lang_code, translate:{规格名:译文}}`。无变体时分别为 `null` / `""`。
- `product_option_items_data` / `product_option_items_translate`：同上，对应规格值。
- Option/Item 的 `translate` key 用**原始文本**（非 ID），保存时保持一致。

## 说明

- 编辑流程：翻译语言列表 → 本接口获取全部数据 → 对比 `data` 与 `translate` 找出缺失/为空的字段 → 三个保存接口分别提交。
- 完整翻译工作流见 [商品翻译](./workflow-product-translate.md)。

# 多语言-保存商品翻译

> 路径：`POST /api/skill/addons-language/save-product-translate`

## 用途

保存指定商品的多语言翻译数据。

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `product_id` | string/int | 是 | 商品 ID |
| `product_translate` | Array[Object] | 是 | 翻译列表，每语言一项 |

### product_translate 子项

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `lang_code` | string | 是 | 语言简码 |
| `title` | string | 是 | 翻译标题（空传 `""`） |
| `sub_title` | string | 是 | 翻译副标题（空传 `""`） |
| `body_html` | string | 是 | 翻译描述 HTML（保留标签，空传 `""`） |
| `meta_title` | string | 是 | 翻译 SEO 标题（空传 `""`） |
| `meta_keywords` | string | 是 | 翻译 SEO 关键词（空传 `""`） |
| `meta_description` | string | 是 | 翻译 SEO 描述（空传 `""`） |
| `feed_title` | string | 是 | 翻译 Feed 标题（空传 `""`） |
| `feed_description` | string | 是 | 翻译 Feed 描述（空传 `""`） |

## 请求示例

```bash
'{"product_id":"7150","product_translate":[{"lang_code":"cn","title":"标题","sub_title":"","body_html":"<p>描述</p>","meta_title":"","meta_keywords":"","meta_description":"","feed_title":"","feed_description":""}]}' | node scripts/proxy/api-call.js POST /api/skill/addons-language/save-product-translate
# 🚨 Windows PowerShell 注意：echo 管道默认 us-ascii 编码，含中文会被替换成 ?；含中文请改用 --data <UTF-8 文件>（apply_patch 或 node 写入）
```

> 完整翻译工作流见 [商品翻译](./workflow-product-translate.md)。

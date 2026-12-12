# 多语言-保存商品规格项翻译

> 路径：`POST /api/skill/addons-language/save-option-item-translate`

## 用途

保存商品规格选项值（Option Item）的多语言翻译数据（按语言简码分组）。

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `product_option_items_translate` | Object | 是 | 外层 key = 语言简码（如 `cn`/`ja`）；每项含 `lang_code` + `translate` |

### product_option_items_translate 结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `lang_code` | string | 语言简码 |
| `translate` | Object | 翻译键值对：key = Item 原始值（`name`），value = 翻译文本；空字符串表示未翻译 |

> 支持部分更新：只传需要修改的语言即可。数组结构（每项含 `lang_code` + `translate`）同样有效。

## 请求示例

```bash
# 含中文/长 JSON → --data <UTF-8 文件>（apply_patch 或 node 写入），避免 PowerShell 管道乱码
node scripts/proxy/api-call.js POST /api/skill/addons-language/save-option-item-translate --data temp/item-cn.json
```

```json
// temp/item-cn.json
{
  "product_option_items_translate": {
    "cn": { "lang_code": "cn", "translate": { "Blue": "蓝色", "Black": "黑色" } },
    "ja": { "lang_code": "ja", "translate": { "Blue": "ブルー", "Black": "ブラック" } }
  }
}
```

## 说明

- 批量核对/补齐某语言规格值翻译：先 [获取商品Item翻译](./get-option-item-translate.md)（按语言分页，返回 `name` + 该语言 `language.lang_name`），以 `name` 为 `translate` 的 key 回存。
- 单商品场景：从 [获取商品翻译](./get-product-translate.md) 的 `product_option_items_translate` 修改后直接提交。
- 完整翻译工作流见 [商品翻译](./workflow-product-translate.md)。

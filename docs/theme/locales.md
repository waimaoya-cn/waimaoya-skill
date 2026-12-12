# Locales — 翻译文件

模版的多语言翻译文件存放在 `locales/json/` 目录。

## 文件命名

`site_lang_{language_code}.json`

例如：`site_lang_cn.json`（中文）、`site_lang_en.json`（英文）、`site_lang_es.json`（西班牙文）。

## 文件结构

```json
{
  "general": {
    "common": [
      { "key": "share", "text": "分享" },
      { "key": "read_more", "text": "阅读更多" },
      { "key": "contact_us", "text": "联系我们" }
    ]
  }
}
```

- `general` — 大分组（分类用，无实质作用）
- `common` — 子分组（分类用，无实质作用）
- `key` — 翻译 key（**必须全局唯一**）
- `text` — 对应语言的翻译值

> `key` 在全局范围内必须唯一，否则会被覆盖。分组名称只起分类作用。

## 使用翻译

通过 `t` filter：
```liquid
{{ 'read_more' | t }}
→ 阅读更多 (中文) / Read more (英文)
```

`t` filter 在当前语言的翻译文件中查找 key 对应的 `text` 值返回。

## 注意事项

- 翻译文件一般由开发者维护，商家后台不可编辑
- 其他语言文件结构必须一致，只是 `text` 值不同
- `locales/` 下的 `lastest/` 和 `text/` 是翻译中间文件，忽略即可

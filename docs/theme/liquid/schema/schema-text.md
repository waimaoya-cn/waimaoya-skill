# Schema 类型 1 — 文本显示

仅用于显示提示文字，不参与值的编辑。

## header — 分组标题

```json
{
  "type": "header",
  "content": {
    "text": "视频设置",
    "lang_params": { "en": "Video settings" }
  }
}
```

## paragraph — 描述文字

```json
{
  "type": "paragraph",
  "content": {
    "text": "[观看教程](https://xxx.link)",
    "lang_params": { "en": "[Watch tutorial](https://xxx.link)" }
  }
}
```
支持 Markdown 链接语法 `[文字](URL)`。

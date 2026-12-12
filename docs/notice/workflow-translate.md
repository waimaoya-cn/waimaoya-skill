# 邮件模版多语言翻译工作流

> 批量翻译邮件模版的 `subject` 和 `body_html` 到店铺支持的各语言。

## ⚠️ 核心铁律

1. **HTML 标签不翻译。** `<table>` `<tr>` `<td>` `<a>` `<img>` `<div>` `<span>` `<br>` 等保留原样。
2. **Liquid 语法不翻译。** `{% if %}` `{% endif %}` `{% for %}` `{% endfor %}` `{% unless %}` `{% assign %}` `{{ variable }}` `{{ variable | filter }}` 等保留原样。
3. **CSS/URL 不翻译。** `style="..."` `href="..."` `src="..."` `color:` `font-size:` 等保留原样。
4. **二段式提交。** collect 后必须等用户确认才能执行。
5. **AI 真翻。** 不复制默认语言原文到译文。

## 翻译模式

| 模式 | 行为 | 参数 |
|------|------|:----:|
| **智能翻译**（默认） | 已有翻译的语言跳过，只翻译未翻译的 | `--mode=smart` |
| **强制翻译** | 全部重新翻译（含已有翻译） | `--mode=force` |

## 流程

```
collect → extract → translate → apply → validate → save
 (脚本)    (脚本)    (AI Agent)   (脚本)    (脚本)    (脚本)
```

| 步骤 | 命令 | 产出 |
|:--:|------|------|
| 1. collect | `translate-email.js --collect` | `temp/email-translate-manifest.json` |
| 2. extract | `translate-body.js extract`（每模版一次） | 每个模版的 `text_nodes` 列表 |
| 3. translate | AI Agent 翻译全部文本节点 | 翻译映射 `{"cn":{...},"ja":{...}}` |
| 4. apply | `translate-body.js apply` ×16 | manifest 中的 `translated.body_html` |
| 5. validate | `translate-body.js validate` ×16 | HTML 标签数一致性检查 |
| 6. save | `translate-email.js --save` | 保存到 API（create/update） |

---

## Step 1-2: collect + extract（脚本自动执行）

```bash
# 收集所有模板信息
node scripts/notice/translate-email.js --collect [--mode=smart|force]

# 对每个模板提取文本节点
node scripts/notice/translate-body.js extract temp/email-translate-manifest.json <template-id>
```

### 自动收集内容
- 邮件模版列表 + 详情（含 `liquid_variables`）→ [theme-list](./theme-list.md) [theme-info](./theme-info.md)
- 店铺语言列表 → [店铺语言列表](../shop-info/languages.md)
- 已有多语言翻译记录 → [theme-get-languages](./theme-get-languages.md)
- `existing_lang_ids` **始终完整记录**（smart/force 模式都一样）

## Step 3: translate（AI Agent 翻译文本节点）

Agent 读取每个模版的文本节点列表，翻译所有文本到目标语言。

> ⚠️ **subject 也必须翻译**：每个语言映射中额外提供一个 `subject` 键（键名固定为 `subject`），对应 `source_subject` 的译文。apply 阶段会自动把 `subject` 写入 `translated[lang].subject`，save 阶段要求该字段非空，缺失会跳过保存。

### 翻译映射格式

```json
{
  "cn": {
    "subject": "感谢您的询盘",
    "Order Confirmed": "订单已确认",
    "Thank you for your order.": "感谢您的订单。",
    "Need Assistance?": "需要帮助？"
  },
  "ja": {
    "subject": "お問い合わせありがとうございます",
    "Order Confirmed": "注文確認済み",
    "Thank you for your order.": "ご注文ありがとうございます。",
    "Need Assistance?": "お困りですか？"
  }
}
```

## Step 4-5: apply + validate（脚本自动执行）

```bash
# 回填翻译到 body_html
'<翻译映射JSON>' | node scripts/notice/translate-body.js apply temp/email-translate-manifest.json <id>
# 🚨 Windows PowerShell 注意：echo 管道默认 us-ascii 编码，含中文会被替换成 ?；含中文请改用 --data <UTF-8 文件>（apply_patch 或 node 写入）

# 校验 HTML 标签完整性
node scripts/notice/translate-body.js validate temp/email-translate-manifest.json <id>
```

- **apply**：安全替换 `>...<` 之间的文本，保护 `<style>` 块；翻译映射中的 `subject` 单独写入 `translated[lang].subject`
- **validate**：对比源和译文 HTML 标签数，`all_valid: true` 才可保存

## Step 6: save（脚本自动执行）

```bash
node scripts/notice/translate-email.js --save temp/email-translate-manifest.json
```

## 安全设计

| 措施 | 说明 |
|------|------|
| **existing_lang_ids 始终记录** | smart/force 模式都完整记录，确保 save 时能正确更新而非重复创建 |
| **错误隔离** | 单条失败不影响其他，全部处理完后汇总报告 |
| **确认门禁** | collect 后展示确认信息，等用户确认才执行翻译 |
| **串行保存** | 保守的逐条保存，避免请求风暴 |
| **style 块保护** | apply 时用占位符替换 `<style>` 块，防止 CSS 被翻译 |
| **HTML 校验** | validate 命令对比源和译文标签数，不一致则告警 |
| **管道路径统一** | 所有脚本通过 `path.join(__dirname, ..)` 定位 skill 根目录 |

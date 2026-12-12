# 商品批量翻译工作流

## ⚠️ 核心铁律（必须遵守）

> **翻译引擎铁律**：第 ④ 步只能由当前宿主 Agent 的 AI 模型直接完成。在 Codex 中默认使用当前 Codex AI 模型；只有用户明确指定另一个当前可用 AI 模型时才切换并记录实际模型。禁止第三方翻译服务、WaiMaoYa 系统翻译、静态词典和原文回填。每个分片必须写入 `_translation_provenance`；保存前依次通过 `ai-translation-gate.js` 与中央 `product-translation-policy.js`。WaiMaoYa get/save 仅用于读取与保存，不生成译文。协议与示例见 [`../language.md`](../language.md)。

### 执行流程
1. **collect 后必须等待用户确认才能执行。** 收集完商品清单和翻译信息后，AI agent 必须展示完整的确认信息（商品列表、语言、预估量），明确询问用户是否执行。只有在用户回复"执行"/"翻译"/"开始"/"go"/"yes"/"ok"等确认词后，才能开始 fill → body-check → translate → apply-all 全链路。禁止在用户未确认的情况下自动开始翻译。

### 翻译质量
1. **AI agent 必须逐商品逐语言翻译，禁止复制英文原文。** title 是每个商品唯一标识，必须逐个翻译。body_html 保留 HTML 标签，只翻译内部文本。
2. **Option/Item（规格名称/规格值）必须翻译。** Color→颜色/カラー/Colore/… , Size→尺码/サイズ/Größe/… 。
3. **一次性翻译所有语言。** 同一商品的所有目标语言在同一次 LLM 调用中完成，不逐语言反复读取。

### 二段式提交（铁律）
| 阶段 | 做什么 | 禁止行为 |
|------|--------|----------|
| ① collect | 收集商品清单 + 语言 + 模式 → 展示给用户 → **必须等待用户确认后才能继续** | ❌ 跳过确认 ❌ 用户未回复就自动执行 |
| ② fill + body-check + translate + apply | 逐批获取翻译数据 → 分析 body_html → AI agent 翻译 → 保存 | ❌ 跳过翻译直接保存原文 ❌ body_html 不分析直接翻 |
| ③ 刷新缓存 | apply-all 完成后，**AI agent 必须询问用户是否需要刷新缓存**。若用户确认，执行 `node scripts/proxy/api-call.js GET /api/skill/base/reflush-shop-cache` | ❌ 跳过缓存刷新询问 |

### 五步完整流程

```
collect → fill → body-check → translate → apply
   ↓        ↓          ↓            ↓          ↓
  清单    取数据   分析body_type   AI翻译    保存到API
```

### AI agent 执行清单

| 步骤 | 谁执行 | 做什么 | 产出 |
|:----:|--------|------|------|
| ① collect | **脚本** | 根据用户选择的商品范围跑 collect 命令 | `translate-manifest.json`（含商品清单+语言+force 标记） |
| ② fill | **脚本** | 跑 fill 命令，一次性生成所有分片（中途中断可 `--resume` 续传） | `translate-chunks/chunk-*.json`（每片 20 个商品，含原始数据和空白 needed） |
| ③ body-check | **脚本** | 对每个分片跑 body-check，生成分析报告 | 终端输出 body_html 分类（代码型/模板型/段落型/简短型） |
| ④ translate | **AI agent** | 读取分片 JSON → 分析 body_html → 逐商品逐语言翻译 → 写回分片 JSON 的 `translated` 字段 | 分片文件的 `translated` 字段被填充 |
| ⑤ apply-all | **脚本** | 跑 apply-all 命令，批量保存到 API | 所有翻译写入系统 |

> ⚠️ **关键**：`lang_codes`、`force` 在 collect 阶段固化为 manifest，fill/translate/apply 阶段不可再修改。AI agent 在第 ④ 步只需读分片数据做翻译，不改变这些元信息。

### 大批量安全
- **分片模式**：>100 商品自动分片（每片 20 个），避免单文件过⼤
- **断点续传**：`--resume N` 从中断位置继续，不重做已完成的分片
- **并发控制**：`--concurrency` 默认 10，网络好可调高，API 慢则调低
- **重试机制**：每个 API 调用最多 2 次自动重试（间隔 2 秒）
- **错误隔离**：单商品失败不阻塞同批其他商品

---

## 商品选择方式

需要翻译的商品，通过以下三种方式之一指定：

| 选择方式 | collect 参数 | 示例 | 说明 |
|----------|--------------|------|------|
| **全部商品** | `--all` | `--all` | 翻译店铺所有商品 |
| **按专辑ID** | `--collection-id <id>` | `--collection-id 369` | 翻译指定专辑下的所有商品 |
| **按商品ID** | `--product-ids "id1,id2,id3"` | `--product-ids "34,23,54,22"` | 翻译指定的若干商品，逗号分隔 |

> 三种方式互斥，不能同时使用。AI agent 根据用户描述选择对应方式。

---

## 模式架构

```
collect → fill → apply
   ↓        ↓       ↓
 轻量清单  取数据   保存翻译
 (只列ID)  (分片)  (自动分批)
```

| 模式 | 命令 | 产出 | 适用场景 |
|------|------|------|----------|
| `collect` | `node scripts/language/translate-product.js --all` / `--collection-id <id>` / `--product-ids "..."` | `temp/translate-manifest.json`（轻量，只含 product_id + title） | 第一步，获取商品清单 |
| `fill` | `node scripts/language/translate-product.js --fill temp/translate-manifest.json --resume 0` | `temp/translate-chunks/chunk-*.json`（含 data + needed，每片 20 商品） | 逐步获取翻译数据，避免内存溢出 |
| `body-check` | `node scripts/language/translate-product.js --body-check temp/translate-chunks/chunk-00000.json` | 分析报告 + `_body_analysis` 字段 | fill 后执行，分类 body_html（代码型/模板型/段落型/简短型） |
| `apply` / `apply-all` | `node scripts/language/translate-product.js --apply-all temp/translate-chunks/` | 保存到 API | 翻译完成后批量保存 |

---

## 快速入口

```bash
# === collect 模式 ===
node scripts/language/translate-product.js --collection-id 5
node scripts/language/translate-product.js --all
node scripts/language/translate-product.js --product-ids "7041,7046"
node scripts/language/translate-product.js --collection-id 5 --lang-codes "cn,ja" --force
node scripts/language/translate-product.js --collection-id 5 --dry-run

# === fill 模式 ===
node scripts/language/translate-product.js --fill temp/translate-manifest.json
node scripts/language/translate-product.js --fill temp/translate-manifest.json --resume 40

# === body-check 模式 ===
node scripts/language/translate-product.js --body-check temp/translate-chunks/chunk-00000.json
node scripts/language/translate-body.js temp/translate-chunks/chunk-00000.json  # 等价独立调用

# === apply 模式 ===
node scripts/language/translate-product.js --apply temp/translate-tasks.json
node scripts/language/translate-product.js --apply-all temp/translate-chunks/
node scripts/language/translate-product.js --apply-all temp/translate-chunks/ --concurrency 20
```

---

## 参数说明

| 参数 | 说明 | 适用模式 | 默认值 |
|------|------|----------|--------|
| `--collection-id` | 专辑ID | collect | — |
| `--product-ids` | 商品ID，逗号分隔 | collect | — |
| `--product-tag` | 商品 tag | collect | — |
| `--all` | 全部商品 | collect | — |
| `--lang-codes` | 翻译语言，逗号分隔 | collect | 全部可用 |
| `--force` | 强制覆盖已有翻译 | collect | 否 |
| `--dry-run` | 仅收集，不提示下一步 | collect | — |
| `--concurrency` | 每批并发商品数 | apply | 10 |
| `--resume N` | 断点续传，从第 N 个商品开始 | fill | 0 |

> ⚠️ `--lang-codes` 和 `--force` 仅在 collect 阶段可用。collect 后这些参数固化为 manifest，fill/translate/apply 阶段不可再修改。

---

## 典型流程

### 小批量（≤50 商品）— 快速流程

```bash
# 1. collect
node scripts/language/translate-product.js --collection-id 369
# → 输出: 5 个商品，8 种语言，非强制

# → AI agent 展示确认信息，询问用户是否执行
#    用户确认后 →

# 2. fill（一次性获取全部数据）
node scripts/language/translate-product.js --fill temp/translate-manifest.json
# → 每片 20 个，5 个 = 1 片

# 3. body-check（分析 body_html 类型）
node scripts/language/translate-product.js --body-check temp/translate-chunks/chunk-00000.json
# → 输出: 3 个需翻译，1 个代码型跳过，1 个简短型

# 4. AI agent 读分片 → 翻译 → 写回
#    （根据 body-check 报告，合理分配翻译精力）

# 5. apply-all
node scripts/language/translate-product.js --apply-all temp/translate-chunks/
# → ✅ 5/5 成功
```

### 大批量（500-10000 商品）— 分片渐进式

```bash
# 1. collect
node scripts/language/translate-product.js --all --lang-codes "cn,ja,de,fr" --force
# → 输出: 5000 个商品，4 种语言，强制

# → AI agent 展示确认信息，询问用户是否执行
#    用户确认后 →

# 2. fill（一次性生成所有分片，每片 20 个商品）
node scripts/language/translate-product.js --fill temp/translate-manifest.json
# → 5000 个商品 → 250 个分片文件 chunk-00000.json ~ chunk-00249.json
#    （中途网络中断可用 --resume 继续）

# 3. AI agent 逐片翻译
#    → 读取 chunk-00000.json
#    → body-check 分析 body_html 类型
#    → 翻译 20 个商品的所有目标语言
#    → 写回 chunk-00000.json 的 translated 字段
#    → 重复直到所有分片翻译完成

# 4. apply-all（所有分片翻译完一起保存）
node scripts/language/translate-product.js --apply-all temp/translate-chunks/ --concurrency 20
```

#### 并发参考表

| 商品数 | 建议 concurrency | 预计耗时 |
|--------|:---:|------|
| 1-100 | 10 | <1 分钟 |
| 100-500 | 10-15 | 1-3 分钟 |
| 500-2000 | 15-20 | 3-10 分钟 |
| 2000-5000 | 20-25 | 10-25 分钟 |
| 5000-10000 | 25-30 | 25-60 分钟 |

---

## 分片文件格式

```json
{
  "generated_at": "2026-06-08T...",
  "chunk_index": 0,
  "range": [0, 20],
  "lang_codes": ["cn", "ja", "de", "tw", "it", "ar", "fr", "nl"],
  "force": true,
  "concurrency": 10,
  "products": [
    {
      "product_id": 7046,
      "title": "Diamond signet ring, Gold rings jewelry",
      "has_need": true,
      "has_options": false,
      "has_items": false,
      "fields": 64,
      "data": {
        "product_data": { "title": "Diamond signet ring...", "body_html": "<p>...</p>", ... },
        "options_data": [],
        "items_data": []
      },
      "needed": {
        "main": {
          "cn": { "title": "Diamond signet ring...", "body_html": "<p>...</p>", ... },
          "ja": { "title": "Diamond signet ring...", "body_html": "<p>...</p>", ... }
        },
        "options": {},
        "items": {}
      },
      "translated": null
    }
  ]
}
```

### AI agent 填充 translated 格式

```json
{
  "translated": {
    "main": {
      "cn": { "title": "钻石印章戒指，黄金戒指珠宝", "body_html": "<p>经典条纹T恤的现代演绎，宽松微短款版型。采用环保麻料和超柔软100%有机棉制成。</p>", "meta_title": "钻石印章戒指，黄金戒指珠宝", ... },
      "ja": { "title": "ダイヤモンドシグネットリング、ゴールドリングジュエリー", "body_html": "<p>クラシックなストライプTシャツの現代版。リラックスしたややクロップド丈。環境に優しいヘンプと超ソフトな100%オーガニックコットン使用。</p>", ... }
    }
  }
}
```

**翻译规则**：
- title — 真实翻译为目标语言
- body_html — 保留 HTML 标签和属性，只翻译 `<h2>` `<h4>` `<p>` `<li>` 中的文本
- meta_title — 翻译为目标语言（通常 = title 的翻译）
- meta_keywords — 如为空则留空
- meta_description — 翻译为目标语言（从 body_html 提取摘要）
- feed_title / feed_description — 如为空则留空

---

## 错误处理 & 断点续传

### fill 中断后恢复

```bash
# 假设 fill 在第 60 个商品时中断（因网络波动）
# 已保存：chunk-00000.json (0-20), chunk-00001.json (20-40), chunk-00002.json (40-60)
# 未完成：从 60 开始

node scripts/language/translate-product.js --fill temp/translate-manifest.json --resume 60
# → 自动跳过已存在的分片，从 chunk-00003 (60-80) 开始
```

### apply 失败

```bash
# apply 中途断开 → 重新执行即可（API 幂等）
node scripts/language/translate-product.js --apply-all temp/translate-chunks/
```

### 单商品失败

- 单个商品 API 调用失败 → 重试 2 次 → 仍失败则跳过（记录到分片文件的 `errors` 字段）
- 不影响同批其他商品
- 失败商品可在 fill 完成后查看分片文件末端 `_saveError` 标记

---

## body_html 翻译注意事项

### 1. HTML 格式翻译

body_html 是 HTML 富文本字段，翻译时需遵循：

- **保留 HTML 结构和标签**：`<div>`、`<h2>`、`<p>`、`<li>`、`<img>` 等全部保留，不改任何属性
- **只翻译可见文本**：HTML 标签之间的文本内容才需要翻译
- **保留内联脚本和 CSS**：`<script>`、`<style>` 标签内的内容**不翻译**
- **保留 URL 和属性值**：`src="..."`、`href="..."`、`class="..."` 等属性值不翻译
- **保留占位符和变量名**：`{{variable}}`、`%s` 等代码内容不翻译

**翻译示例**：

```html
<!-- 原文 -->
<h2 class="font-medium">The Iconic Silhouette</h2>
<ul class="list-disc">
  <li>Cutaway collar</li>
  <li>front button fastening</li>
</ul>

<!-- 中文翻译（只翻译文本，保留 HTML 结构） -->
<h2 class="font-medium">标志性剪影</h2>
<ul class="list-disc">
  <li>翻领</li>
  <li>前纽扣门襟</li>
</ul>
```

### 2. 超长 body_html 处理

body_html 可能达到几万甚至十几万字符（如产品 6848 为 170KB），包含大量 HTML 和内联 JS。对于这种情况：

| 策略 | 说明 |
|------|------|
| **抽样识别** | AI agent 取 body_html 的前 500 字符 + 后 200 字符，快速判断类型和翻译需求 |
| **纯 HTML 展示型**（如商品详情页） | 翻译 `<h1>`~`<h6>`、`<p>`、`<li>` 中的文本；`<script>`、`<style>` 保持原样 |
| **纯文本段落型** | 如果 body_html 只是一个 `<p>` 包裹的长段文字 → 完整翻译（保留 HTML 标签） |
| **模板代码型** | 如果主要包含 `<script>`、JS 代码、CSS → 此类字段可能**不需要翻译**（代码本身就是多语言无关的），直接 copy 原文 |
| **分片翻译** | 对于真正需要翻译的超长 body_html，AI agent 可在回复中分段输出翻译结果，脚本负责拼接 |
| **内容摘要** | 超长 body_html 中，AI agent 翻完可见文本后，可生成简短摘要存入 `meta_description` 字段 |

**实际检测到的 body_html 长度分布（collection 371, 100 产品）**：

| 长度范围 | 产品数 | 策略 |
|----------|:-----:|------|
| 0-2000 字符 | 83 | 完整翻译 |
| 2000-5000 字符 | 15 | 完整翻译 |
| 123K 字符（含大量 JS） | 1 | 模板代码，不需要翻译 |
| 170K 字符（含大量 JS） | 1 | 模板代码，不需要翻译 |

### 3. 翻译质量要求

- AI agent 生成的翻译文本必须是**真实翻译**，不是英文原文拷贝
- 翻译错误（如将 body_html 原样返回）等同于未翻译，导致 API 数据不更新
- 常见错误：`??` 运算符 fallback 到英文原文（`tr[f] = task.translated.main[lc][f] ?? src[f]`）

---

## 前置条件
1. 店铺已通过 [保存店铺语言](./save-language.md) 配置好语言
2. 多语言插件已开启

---

> 参考：[多语言概况](../language.md) | [翻译语言列表](./translate-langs.md)

# 博客文章批量翻译工作流

> 对店铺博客文章进行批量多语言翻译。博客文章翻译包含 6 个字段（title、summary_html、body_html、meta_title、meta_keywords、meta_description）。

## ⚠️ 核心铁律（必须遵守）

> **翻译引擎铁律**：翻译只能由当前宿主 Agent 的 AI 模型直接完成；禁止第三方翻译、WaiMaoYa 系统翻译、静态词典和原文回填。每个分片必须写入 `_translation_provenance`，保存前通过 `ai-translation-gate.js`；协议见 [`../language.md`](../language.md)。

### 执行流程
1. **collect 后必须等待用户确认才能执行。** 收集完博客文章清单和翻译信息后，AI agent 必须展示完整的确认信息（博客文章列表、语言、预估量），明确询问用户是否执行。只有在用户回复"执行"/"翻译"/"开始"/"go"/"yes"/"ok"等确认词后，才能开始 fill → body-check → translate → apply-all 全链路。禁止在用户未确认的情况下自动开始翻译。

### 翻译质量
1. **AI agent 必须逐博客文章逐语言翻译，禁止复制英文原文。** title 是每个博客文章唯一标识，必须逐个翻译。
2. **body_html 必须保留完整 HTML 结构，只翻译标签内可见文本。** 严禁修改/删除/替换任何 HTML 标签及属性，`<script>` / `<style>` 内不翻译。无论 body_html 是纯文本还是富文本，output 中必须保持与 input 完全一致的 HTML 骨架。
3. **一次性翻译所有语言。** 同一博客文章的所有目标语言在同一次 LLM 调用中完成，不逐语言反复读取。
4. **源字段为空则跳过。** fill 阶段自动过滤空源字段（如 `meta_keywords` 等为空时不收入 `needed`），减少无关 token 消耗。
5. **body_html 未翻译硬拦截。** apply-all 阶段 `isBodyUntranslated` 检测返回 true 时，该语言不保存到 API 并记录为 errors（非 warnings），确保前端不会展示英文原文。

### 二段式提交（铁律）
| 阶段 | 做什么 | 禁止行为 |
|------|--------|----------|
| ① collect | 用户必须指定博客文章范围（全部/指定ID/按标题搜索）→ 收集清单 + 语言 → 展示确认信息 + 问题检测 → **必须等待用户确认后才能继续** | ❌ 跳过确认 ❌ 用户未回复就自动执行 |
| ② fill + body-check + translate + apply-all | 逐批获取翻译数据 → 分析 body_html → AI agent 翻译 → 保存 | ❌ 跳过翻译直接保存原文 ❌ 修改/删除 HTML 标签 ❌ body_html 不分析直接翻 |
| ③ 刷新缓存 | apply-all 完成后，**AI agent 必须询问用户是否需要刷新缓存**。若用户确认，执行 `node scripts/proxy/api-call.js GET /api/skill/base/reflush-shop-cache` | ❌ 跳过缓存刷新询问 |

### 五步完整流程

```
collect → fill → body-check → translate → apply-all
   ↓        ↓          ↓            ↓          ↓
  清单    取数据   分析body_type   AI翻译    保存到API
```

| 步骤 | 谁执行 | 做什么 | 产出 |
|:----:|--------|------|------|
| ① collect | **脚本** | 跑 collect 命令，收集清单 → 展示确认信息（含问题检测）→ 等待用户确认 | `translate-manifest.json` |
| ② fill | **脚本** | 跑 fill 命令，生成分片 | `translate-chunks/chunk-*.json` |
| ③ body-check | **脚本** | 对分片跑 body-check，分析 body_html 类型 | 分析报告 |
| ④ translate | **AI agent** | 读分片 → 翻译 → 写回 `translated` 字段 | 分片文件的 `translated` 填充 |
| ⑤ apply-all | **脚本** | 跑 apply-all，批量保存到 API | 翻译写入系统 |

---

## 博客文章选择方式

**核心流程**：先通过 API 获取符合条件的博客文章 ID，再统一走二段式翻译流程。

> `--all` 和 `--keyword` 通过 [blog-article-list](../blog-article/list.md) API 获取博客文章 ID 列表；`--article-ids` 直接使用传入的 ID。

| 选择方式 | collect 参数 | 示例 | 数据来源 |
|----------|--------------|------|----------|
| **指定博客文章ID** | `--article-ids "id1,id2"` | `--article-ids "481,482"` | 直接使用传入ID，逐个调 `get-blog-article-translate` 查标题 |
| **全部博客文章** | `--all` | `--all` | `blog-article/list` 分页 |
| **按标题搜索** | `--keyword "关键词"` | `--keyword "Top 10"` | `blog-article/list?title=` 模糊搜索 |

获取 ID 后，统一进入翻译流水线：**collect → manifest → fill → body-check → translate → apply-all**。

---

## 翻译类型

> 用户不指定 → 默认 `false`（只翻译空字段）。

| 类型 | collect 参数 | fill 行为 |
|------|-------------|-----------|
| 只翻译空的（默认） | 不传 `--force` | `needed` 只收录 `v == null \|\| v === ''` 的字段 |
| 强制覆盖全部 | `--force` | `needed` 收录所有字段，已有翻译也重新翻 |

---

## 快速入口

```bash
# === collect 模式 ===
node scripts/language/translate-blog-article.js --all
node scripts/language/translate-blog-article.js --all --force
node scripts/language/translate-blog-article.js --all --lang-codes "cn,ja"
node scripts/language/translate-blog-article.js --keyword "Top 10"
node scripts/language/translate-blog-article.js --article-ids "481,482"
node scripts/language/translate-blog-article.js --article-ids "481" --force

# === fill 模式 ===
node scripts/language/translate-blog-article.js --fill temp/translate-manifest.json
node scripts/language/translate-blog-article.js --fill temp/translate-manifest.json --resume 40

# === body-check 模式（单文件 / 自动目录） ===
node scripts/language/translate-blog-article.js --body-check temp/translate-chunks/chunk-00000.json
node scripts/language/translate-blog-article.js --body-check temp/translate-chunks/   # 自动处理所有分片

# === apply-all 模式 ===
node scripts/language/translate-blog-article.js --apply-all temp/translate-chunks/
node scripts/language/translate-blog-article.js --apply-all temp/translate-chunks/ --concurrency 20
```

---

## 参数说明

| 参数 | 说明 | 适用模式 | 默认值 |
|------|------|----------|--------|
| `--all` | 全部博客文章 | collect | — |
| `--article-ids` | 博客文章ID，逗号分隔 | collect | — |
| `--keyword` | 按标题模糊搜索 | collect | — |
| `--lang-codes` | 翻译语言，逗号分隔 | collect | 全部可用 |
| `--force` | 强制覆盖已有翻译 | collect | 否（只翻空的） |
| `--concurrency` | 每批并发博客文章数 | apply-all | 10 |
| `--resume N` | 断点续传，从第 N 个博客文章开始 | fill | 0 |

> ⚠️ `--lang-codes` 和 `--force` 仅在 collect 阶段可用，固化后不可再修改。

---

## collect 阶段详细流程

### 1. 用户输入

用户必须提交博客文章范围，AI agent 据此选择参数：

| 用户描述 | 推断参数 |
|----------|----------|
| "全部博客文章" / "所有博客文章" / "翻译所有博客文章" | `--all` |
| "博客文章 481" / "翻译ID为481的博客文章" | `--article-ids "481"` |
| "博客文章 481, 482" | `--article-ids "481,482"` |
| "标题包含Top 10的" / "Top 10开头的" | `--keyword "Top 10"` |

**force 和 lang-codes 推断**：

| 用户描述 | 推断 |
|----------|------|
| 未提及翻译范围 | `--force` 不传 → 默认只翻空的 |
| "重新翻译" / "强制覆盖" / "全部重新翻译" | `--force` |
| 未提及语言 | 脚本自动获取全部可用语言 |
| "只翻中文和日文" | `--lang-codes "cn,ja"` |

### 2. 脚本收集

```
node scripts/language/translate-blog-article.js --all  (或 --article-ids)
```

脚本收集文章清单 → 获取可用语言 → 输出确认信息。

### 3. 确认信息（含问题检测）

```
══════════════════════════════════════════════════
博客文章批量翻译 — 阶段1: 收集博客文章清单
══════════════════════════════════════════════════
[收集] 共 108 个博客文章
[收集] 翻译语言: cn, ja, de, tw, it, ar, fr, nl
[收集] 强制翻译: 否

📋 博客文章翻译任务确认
  博客文章数: 108 个
  翻译语言: cn, ja, de, tw, it, ar, fr, nl（8 种）
  翻译模式: 仅翻译空字段
  翻译字段: title, summary_html, body_html, meta_title, meta_keywords, meta_description（共 6 个）

  博客文章清单:
    1. [481] Top 10 Cross-Border eCommerce SaaS Platforms
    2. [482] Guide to DTC Brand Building
    ...
    108. [588] SEO Best Practices
  预估分片: 6 片（每片 20 个博客文章）
  预估字段: 648 原文字段 × 8 语言 = 5184 可能翻译项
```

### 4. 问题检测

AI agent 必须检查以下问题并报告给用户：

| 检查项 | 问题 | 处理 |
|--------|------|------|
| 博客文章数为 0 | "错误: 未找到博客文章" | 脚本已 exit，提示用户调整范围 |
| 指定 ID 不存在 | 标题显示 `#ID` | 标记为 ⚠️ 并在确认信息中列出 |
| 语言列表为空 | 回退默认 cn, ja, de | 标注"⚠️ 语言列表获取失败，使用默认" |
| force=true 但博客文章数很大 | 大量已有翻译被覆盖 | 提示"⚠️ 强制模式将覆盖 N 个博客文章已有翻译" |
| 全部已有翻译 | 所有字段都已翻译 | 提示"✅ 所有博客文章已有完整翻译，无需处理" |

### 5. 用户确认

展示确认信息后，AI agent 必须明确询问用户是否执行（如"是否开始翻译？请回复'执行'确认"），等待用户回复。用户输入"翻译"/"执行"/"开始"/"go"/"yes"/"ok" → AI agent 按序执行以下全链路：

```
1. 跑 fill（自动循环完成所有分片）
2. 跑 body-check（目录模式一次性分析所有分片）
3. 逐片 AI 翻译（读取分片 → 翻译 → 写回 translated）
4. apply-all 一次性保存所有分片
```

---

## fill 阶段

```bash
node scripts/language/translate-blog-article.js --fill temp/translate-manifest.json
```

- **自动循环**：一次命令自动处理完所有博客文章（每批 20 个），无需多次执行
- 若中断（Ctrl+C），重新运行同一条命令即可断点续传
- 也可用 `--resume N` 显式指定续传位置
- 对每个博客文章调用 `get-blog-article-translate` 获取原始数据和已有翻译
- 按 force 标记判断哪些字段需要翻译 → 填入 `needed`
- 全部获取完成后终端提示 `✅`

---

## body-check 阶段

```bash
# 单文件
node scripts/language/translate-blog-article.js --body-check temp/translate-chunks/chunk-00000.json
# 或目录（自动处理所有分片）
node scripts/language/translate-blog-article.js --body-check temp/translate-chunks/
```

分析 body_html 类型：HTML模板型 / 长段落型 / 简短型 / 代码模板型 / 空字段
- 目录模式自动合并所有分片的统计结果

---

## translate 阶段（AI agent）

### 分片文件格式

> ⚠️ `needed` 中的值为**英文原文占位**，AI agent 需将其翻译为目标语言后写入 `translated`。

```json
{
  "chunk_index": 0,
  "lang_codes": ["cn", "ja", ...],
  "collections": [
    {
      "article_id": 481,
      "title": "Top 10 Cross-Border eCommerce SaaS Platforms",
      "has_need": true,
      "fields": 35,
      "data": {
        "title": "Top 10 Cross-Border eCommerce SaaS Platforms",
        "summary_html": "",
        "body_html": "<h2>The Rise of Cross-Border SaaS eCommerce</h2>...",
        "meta_title": "Top 10 Cross-Border eCommerce SaaS Platforms 2026",
        "meta_keywords": "cross-border, ecommerce, SaaS",
        "meta_description": "Discover the top 10 cross-border eCommerce SaaS platforms."
      },
      "needed": {
        "main": {
          "cn": { "title": "Top 10 Cross-Border eCommerce SaaS Platforms", "summary_html": "", "body_html": "<h2>The Rise...</h2>", ... },
          "ja": { ... }
        }
      },
      "translated": null
    }
  ]
}
```

### 翻译规则

| 字段 | 规则 |
|------|------|
| `title` | 翻译为目标语言标题，保持长度接近原文 |
| `summary_html` | 保留所有 HTML 标签，只翻译标签内文本 |
| `body_html` | 保留所有 HTML 标签，只翻译标签内文本。详见 [body_html 翻译注意事项](#body_html-翻译注意事项) |
| `meta_title` | 翻译为目标语言（通常 = title 的翻译） |
| `meta_keywords` | 空则留空；有内容则翻译 |
| `meta_description` | 翻译为目标语言 |

### 写入格式

AI agent 只修改每个条目的 `translated` 字段：

```json
"translated": {
  "main": {
    "cn": {
      "title": "2026年独立站十大跨境电商SaaS平台",
      "summary_html": "",
      "body_html": "<h2>2026年跨境SaaS电商的崛起</h2>...",
      "meta_title": "2026年十大跨境电商SaaS平台",
      "meta_keywords": "跨境电商SaaS，DTC平台对比",
      "meta_description": "探索2026年适用于独立站的10大跨境电商SaaS平台。"
    },
    "ja": { ... }
  }
}
```

### translate 渐进式流程

**⚠️ AI agent 翻译避坑**：写入分片时必须"读取最新版 → 追加翻译 → 写回"，不能"读取旧版 → 覆盖写回"。
推荐做法：每个临时翻译脚本都在开头重新 `readFileSync` 分片文件后再修改写回，
确保基于最新版本操作。多个临时脚本串行执行（等前一个完成再开始下一个），不可并行。

**小批量（≤5 个分片）**：AI agent 逐片翻译即可。

**大批量（>5 个分片）**：分片渐进式翻译，每次处理一批分片（建议 3-5 片/轮）：

```
1. 读取下一批分片（如 chunk-00000.json ~ chunk-00004.json）
2. 逐片翻译 → 写回（body-check 已在第③步全局完成）
3. 报告进度（已翻译/总博客文章数）→ 继续下一批
4. 重复直到所有分片翻译完成
```

---

## apply-all 阶段

```bash
node scripts/language/translate-blog-article.js --apply-all temp/translate-chunks/
node scripts/language/translate-blog-article.js --apply-all temp/translate-chunks/ --concurrency 20
```

**并发机制**：
- 读取所有分片文件，收集 `has_need=true && translated != null` 的条目
- 按 `--concurrency`（默认 10）分批：同批内各博客文章并发调用 `save-blog-article-translate` API
- 每批保存完成后间隔 300ms，再开始下一批
- 每个 API 调用自动重试 2 次（间隔 2 秒）
- 保存 API 幂等，中断重跑即可

**并发参考**：

| 博客文章数 | 建议 concurrency |
|--------|:---:|
| 1-100 | 10 |
| 100-500 | 10-15 |
| 500-2000 | 15-20 |
| 2000-5000 | 20-25 |

---

## 错误处理

| 场景 | 处理 |
|------|------|
| fill 中断 | `--fill ... --resume N` 续传 |
| apply 中断 | 重新执行 apply-all（API 幂等） |
| 单博客文章失败 | 重试 2 次，仍失败则跳过，记录错误 |
| 博客文章不存在 | collect 阶段标记标题为 `#ID`，告知用户 |

---

## body_html 翻译注意事项

**核心原则**：body_html 是 HTML 富文本，翻译后必须保留完整 HTML 结构，只替换可见文本。

**翻译示例**：

```html
<!-- 原文（英文） -->
<p>Cross-border eCommerce continues to grow rapidly</p>

<!-- cn 翻译 → 保留 <p> 标签，翻译内部文本 -->
<p>跨境电商持续快速增长</p>

<!-- 原文（含多个标签） -->
<h2>Introduction</h2><p>The global market is expanding</p><ul><li>Market trends</li></ul>

<!-- ja 翻译 → 所有标签保留，只翻译标签内文本 -->
<h2>はじめに</h2><p>世界市場は拡大しています</p><ul><li>市場動向</li></ul>
```

**具体规则**：

- **保留 HTML 结构和标签**：`<h2>`、`<p>`、`<li>`、`<img>` 等全部保留，不改任何属性
- **只翻译可见文本**：HTML 标签之间的文本内容
- **保留内联脚本和 CSS**：`<script>`、`<style>` 标签内不翻译
- **保留 URL 和属性值**：`src="..."`、`href="..."`、`class="..."`、`style="..."` 不翻译
- AI agent 翻译结果必须是真实翻译，不是英文原文拷贝

---

## 前置条件
1. 店铺已通过 [设置多语言](./config-set.md) 配置好语言
2. 多语言插件已开启

---

> 参考：[多语言概况](../language.md) | [翻译语言列表](./translate-langs.md) | [获取博客文章翻译](./get-blog-article-translate.md) | [保存博客文章翻译](./save-blog-article-translate.md) | [博客文章列表](../blog-article/list.md) | [刷新缓存](../shop-info/reflush_cache.md)

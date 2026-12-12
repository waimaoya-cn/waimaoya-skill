# 商品专辑批量翻译工作流

> 对店铺商品专辑进行批量多语言翻译。商品专辑翻译包含 5 个翻译字段（title、body_html、meta_title、meta_keywords、meta_description），无规格/变体等复杂结构，无 sub_title。

## ⚠️ 核心铁律（必须遵守）

> **翻译引擎铁律**：翻译只能由当前宿主 Agent 的 AI 模型直接完成；禁止第三方翻译、WaiMaoYa 系统翻译、静态词典和原文回填。每个分片必须写入 `_translation_provenance`，保存前通过 `ai-translation-gate.js`；协议见 [`../language.md`](../language.md)。

### 执行流程
1. **collect 后必须等待用户确认才能执行。** 收集完商品专辑清单和翻译信息后，AI agent 必须展示完整的确认信息（商品专辑列表、语言、预估量），明确询问用户是否执行。只有在用户回复"执行"/"翻译"/"开始"/"go"/"yes"/"ok"等确认词后，才能开始 fill → body-check → translate → apply-all 全链路。禁止在用户未确认的情况下自动开始翻译。

### 翻译质量
1. **AI agent 必须逐商品专辑逐语言翻译，禁止复制英文原文。** title 是每个商品专辑唯一标识，必须逐个翻译。
2. **body_html 必须保留完整 HTML 结构，只翻译标签内可见文本。** 严禁修改/删除/替换任何 HTML 标签及属性，`<script>` / `<style>` 内不翻译。无论 body_html 是纯文本还是富文本，output 中必须保持与 input 完全一致的 HTML 骨架。
3. **一次性翻译所有语言。** 同一商品专辑的所有目标语言在同一次 LLM 调用中完成，不逐语言反复读取。
4. **源字段为空则跳过。** fill 阶段自动过滤空源字段（如 `meta_keywords`、`meta_description` 等为空时不收入 `needed`），减少无关 token 消耗。
5. **body_html 未翻译硬拦截。** apply-all 阶段 `isBodyUntranslated` 检测返回 true 时，该语言不保存到 API 并记录为 errors（非 warnings），确保前端不会展示英文原文。

### 二段式提交（铁律）
| 阶段 | 做什么 | 禁止行为 |
|------|--------|----------|
| ① collect | 用户必须指定商品专辑范围（全部/指定ID/按标题搜索）→ 收集清单 + 语言 → 展示确认信息 + 问题检测 → **必须等待用户确认后才能继续** | ❌ 跳过确认 ❌ 用户未回复就自动执行 |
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

## 商品专辑选择方式

**核心流程**：先通过 API 获取符合条件的商品专辑 ID，再统一走二段式翻译流程。

> `--all` 和 `--keyword` 通过 [collection-list](../collections/list.md) API 获取商品专辑 ID 列表；`--collection-ids` 直接使用传入的 ID。

| 选择方式 | collect 参数 | 示例 | 数据来源 |
|----------|--------------|------|----------|
| **指定商品专辑ID** | `--collection-ids "id1,id2"` | `--collection-ids "342,343"` | 直接使用传入ID，逐个调 `get-collection-translate` 查标题 |
| **全部商品专辑** | `--all` | `--all` | `product-collection/list` 分页 |
| **按标题搜索** | `--keyword "关键词"` | `--keyword "Summer"` | `product-collection/list?title=` 模糊搜索 |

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
node scripts/language/translate-collection.js --all
node scripts/language/translate-collection.js --all --force
node scripts/language/translate-collection.js --all --lang-codes "cn,ja"
node scripts/language/translate-collection.js --keyword "Summer"
node scripts/language/translate-collection.js --collection-ids "342,343"
node scripts/language/translate-collection.js --collection-ids "342" --force

# === fill 模式 ===
node scripts/language/translate-collection.js --fill temp/translate-manifest.json
node scripts/language/translate-collection.js --fill temp/translate-manifest.json --resume 40

# === body-check 模式 ===
node scripts/language/translate-collection.js --body-check temp/translate-chunks/chunk-00000.json

# === apply-all 模式 ===
node scripts/language/translate-collection.js --apply-all temp/translate-chunks/
node scripts/language/translate-collection.js --apply-all temp/translate-chunks/ --concurrency 20
```

---

## 参数说明

| 参数 | 说明 | 适用模式 | 默认值 |
|------|------|----------|--------|
| `--all` | 全部商品专辑 | collect | — |
| `--collection-ids` | 商品专辑ID，逗号分隔 | collect | — |
| `--keyword` | 按标题模糊搜索 | collect | — |
| `--lang-codes` | 翻译语言，逗号分隔 | collect | 全部可用 |
| `--force` | 强制覆盖已有翻译 | collect | 否（只翻空的） |
| `--concurrency` | 每批并发商品专辑数 | apply-all | 10 |
| `--resume N` | 断点续传，从第 N 个商品专辑开始 | fill | 0 |

> ⚠️ `--lang-codes` 和 `--force` 仅在 collect 阶段可用，固化后不可再修改。

---

## collect 阶段详细流程

### 1. 用户输入

用户必须提交商品专辑范围，AI agent 据此选择参数：

| 用户描述 | 推断参数 |
|----------|----------|
| "全部商品专辑" / "所有商品专辑" / "翻译所有商品专辑" | `--all` |
| "商品专辑 342" / "翻译ID为342的商品专辑" | `--collection-ids "342"` |
| "商品专辑 342, 343" | `--collection-ids "342,343"` |
| "标题包含Summer的" / "Summer开头的" | `--keyword "Summer"` |

**force 和 lang-codes 推断**：

| 用户描述 | 推断 |
|----------|------|
| 未提及翻译范围 | `--force` 不传 → 默认只翻空的 |
| "重新翻译" / "强制覆盖" / "全部重新翻译" | `--force` |
| 未提及语言 | 脚本自动获取全部可用语言 |
| "只翻中文和日文" | `--lang-codes "cn,ja"` |

### 2. 脚本收集

```
node scripts/language/translate-collection.js --all  (或 --collection-ids)
```

脚本收集专辑清单 → 获取可用语言 → 输出确认信息。

### 3. 确认信息（含问题检测）

```
══════════════════════════════════════════════════
商品专辑批量翻译 — 阶段1: 收集商品专辑清单
══════════════════════════════════════════════════
[收集] 共 48 个商品专辑
[收集] 翻译语言: cn, ja, de, tw, it, ar, fr, nl
[收集] 强制翻译: 否

📋 商品专辑翻译任务确认
  商品专辑数: 48 个
  翻译语言: cn, ja, de, tw, it, ar, fr, nl（8 种）
  翻译模式: 仅翻译空字段
  翻译字段: title, body_html, meta_title, meta_keywords, meta_description（共 5 个）

  商品专辑清单:
    1. [342] Summer Collection
    2. [343] Living Room
    3. [344] Outdoor Lighting
    ...
    48. [389] Winter Sale
  预估分片: 3 片（每片 20 个商品专辑）
  预估字段: 288 原文字段 × 8 语言 = 2304 可能翻译项
```

### 4. 问题检测

AI agent 必须检查以下问题并报告给用户：

| 检查项 | 问题 | 处理 |
|--------|------|------|
| 商品专辑数为 0 | "错误: 未找到商品专辑" | 脚本已 exit，提示用户调整范围 |
| 指定 ID 不存在 | 标题显示 `#ID` | 标记为 ⚠️ 并在确认信息中列出 |
| 语言列表为空 | 回退默认 cn, ja, de | 标注"⚠️ 语言列表获取失败，使用默认" |
| force=true 但商品专辑数很大 | 大量已有翻译被覆盖 | 提示"⚠️ 强制模式将覆盖 N 个商品专辑已有翻译" |
| 全部已有翻译 | 所有字段都已翻译 | 提示"✅ 所有商品专辑已有完整翻译，无需处理" |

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
node scripts/language/translate-collection.js --fill temp/translate-manifest.json
```

- **自动循环**：一次命令自动处理完所有商品专辑（每批 20 个），无需多次执行
- 若中断（Ctrl+C），重新运行同一条命令即可断点续传
- 也可用 `--resume N` 显式指定续传位置
- 对每个商品专辑调用 `get-collection-translate` 获取原始数据和已有翻译
- 按 force 标记判断哪些字段需要翻译 → 填入 `needed`
- 全部获取完成后终端提示 `✅`

---

## body-check 阶段

```bash
node scripts/language/translate-collection.js --body-check temp/translate-chunks/chunk-00000.json
```

分析 body_html 类型：HTML模板型 / 长段落型 / 简短型 / 代码模板型 / 空字段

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
      "collection_id": 342,
      "title": "Summer Collection",
      "has_need": true,
      "fields": 42,
      "data": {
        "title": "Summer Collection",
        "body_html": "<p>Summer essentials...</p>",
        "meta_title": "Summer Collection",
        "meta_keywords": "",
        "meta_description": ""
      },
      "needed": {
        "main": {
          "cn": { "title": "Summer Collection", "body_html": "<p>...</p>", ... },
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
      "title": "夏季系列",
      "body_html": "<p>夏季必备单品...</p>",
      "meta_title": "夏季系列",
      "meta_keywords": "夏季,系列,时尚",
      "meta_description": "探索我们的夏季系列，时尚与舒适的完美结合。"
    },
    "ja": { ... }
  }
}
```

### translate 渐进式流程

**小批量（≤5 个分片）**：AI agent 逐片翻译即可。

**大批量（>5 个分片）**：分片渐进式翻译，每次处理一批分片（建议 3-5 片/轮）：

```
1. 读取下一批分片（如 chunk-00000.json ~ chunk-00004.json）
2. 逐片翻译（body-check 已在第③步全局完成）→ 翻译 → 写回
3. 报告进度（已翻译/总商品专辑数）→ 继续下一批
4. 重复直到所有分片翻译完成
```

**单分片内完整示例**：

分片 `chunk-00000.json` 含 1 个商品专辑：

1. body-check → body_html = 段落型，需要完整翻译
2. 读取 chunk，entries 含 data + needed
3. AI agent 一次性翻译完所有目标语言 → 写回 translated
4. 将分片 JSON 写回文件

---

## apply-all 阶段

```bash
node scripts/language/translate-collection.js --apply-all temp/translate-chunks/
node scripts/language/translate-collection.js --apply-all temp/translate-chunks/ --concurrency 20
```

**并发机制**：
- 读取所有分片文件，收集 `has_need=true && translated != null` 的条目
- 按 `--concurrency`（默认 10）分批：同批内各商品专辑并发调用 `save-collection-translate` API
- 每批保存完成后间隔 300ms，再开始下一批
- 每个 API 调用自动重试 2 次（间隔 2 秒）
- 保存 API 幂等，中断重跑即可

**并发参考**：

| 商品专辑数 | 建议 concurrency |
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
| 单商品专辑失败 | 重试 2 次，仍失败则跳过，记录错误 |
| 商品专辑不存在 | collect 阶段标记标题为 `#ID`，告知用户 |

---

## body_html 翻译注意事项

**核心原则**：body_html 是 HTML 富文本，翻译后必须保留完整 HTML 结构，只替换可见文本。

**翻译示例**：

```html
<!-- 原文（英文） -->
<p>Clothes collection - Fashion clothing for all seasons</p>

<!-- cn 翻译 → 保留 <p> 标签，翻译内部文本 -->
<p>服装系列 - 四季时尚服饰</p>

<!-- 原文（含多个标签） -->
<h2>Summer Sale</h2><p>Up to 50% off</p><ul><li>Free shipping</li></ul>

<!-- ja 翻译 → 所有标签保留，只翻译标签内文本 -->
<h2>サマーセール</h2><p>最大50%オフ</p><ul><li>送料無料</li></ul>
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

> 参考：[多语言概况](../language.md) | [翻译语言列表](./translate-langs.md) | [获取商品专辑翻译](./get-collection-translate.md) | [保存商品专辑翻译](./save-collection-translate.md)

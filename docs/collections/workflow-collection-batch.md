# 商品专辑批量创建/更新/添加商品-工作流 (Collection Batch Create/Update/Add Products)

## 概述

一次性处理**多个专辑任务**。支持三种 action：
- `create`：新建专辑 + 可选添加商品
- `update`：更新已有专辑字段 + 可选添加商品
- `add_only`：仅给已有专辑追加商品

---

## ⚠️ 铁律

1. **二段式提交。** Phase 1（检查→确认）→ 用户说"执行" → Phase 2（执行→汇总）→ Phase 3（缓存）。严禁跳过任何阶段。
2. **语言一致性。** 用户指定了语言（如"专辑语言为：英文"），则所有 title、body_html、meta_* 必须是该语言。**不是目标语言的，Phase 1 中 Agent 先翻译再展示确认。**
3. **缺失字段自动补全。** create 时，**逐字段**检查 body_html、meta_title、meta_keywords、meta_description。只要有任意一个字段未提供或为空，Agent 在 Phase 1 中自动生成（目标语言），一并展示确认。**用户提供了部分字段不等于其他字段不需要补全。**
4. **一次确认，一次执行。** 全部任务统一确认，禁止逐个任务询问。
5. **全部完成后统一询问缓存刷新。** 禁止自动刷新、禁止逐个任务询问。
6. **搜索必须分页全量 + 去重。** `batch-collection.js` 已内置。

---

## Phase 1：解析 + 检查 + 翻译 + 补全（Agent，不调脚本）

### 1.1 提取全局语言

用户可能在输入的任何位置声明语言，如：
- "商品专辑的语言为：英文"
- "专辑语言：英语"
- "语言：English"

提取为 `lang`（如 `"en"`）。**无声明则跳过语言检查。**

### 1.2 解析 `#N` 块

从每个 `#N` 任务中提取：

| 维度 | 提取内容 | 来源模式 |
|------|---------|---------|
| action | create / update / add_only | "创建商品专辑" → create；"商品专辑id：X" + 更新字段 → update；"商品专辑id：X" + 仅添加 → add_only |
| title | 专辑标题 | "商品专辑-标题为：XXX" |
| body_html | 描述 | "商品专辑-描述为：XXX" |
| 图片 | AI 生成 / 本地路径 / 无 | "商品专辑-图片：AI自动生成"；"商品专辑-图片：PC=xxx" |
| 商品来源 | 直接 ID 或 搜索条件 | "添加商品id：1,2,3"；"商品标题包含："；"商品tag为：" |

### 1.3 语言翻译（铁律 #2）

> 仅当用户声明了全局语言且字段内容不是目标语言时触发。

对 create 任务的 title 和 body_html 逐字段检查：

1. 检测字段文本的语言（中文 / 英文 / 其他）
2. 若与目标语言不一致 → Agent 翻译为目标语言
3. 翻译后的文本保留原意，不添加额外信息
4. 翻译结果在确认清单中展示，标注 🈵 翻译标记

```markdown
| # | Action | 专辑 | ⚠️ |
|---|:------:|------|-----|
| 3 | 🆕 create | title: "Denim Jacket Shirt" ← 🈵 已翻译（原: 单宁夹克衬衫） | 🈵 body_html 已翻译 |
```

### 1.4 缺失字段补全（铁律 #3）

> 仅对 create 任务。字段不存在或为空时，Agent 自动生成。

| 缺失字段 | 生成内容 | 语言 |
|---------|---------|------|
| `body_html` | 1-2 句英文描述（`<p>...</p>`），介绍该专辑 | 用户指定的语言（默认英文） |
| `meta_title` | `{title} - Shop Online \| Best Deals & Fast Shipping` | 用户指定的语言 |
| `meta_keywords` | 从 title 提取关键词 + 行业长尾词，逗号分隔 | 英文（SEO 规范） |
| `meta_description` | 1-2 句描述，含 title、关键词、Call to Action | 用户指定的语言 |

生成后在确认清单中展示，标注 ✨ 补全标记。

### 1.5 逐条检查

| 检查项 | 规则 | 不满足 |
|--------|------|--------|
| action 可识别 | 匹配 `create` / `update` / `add_only` | ⚠️ 标记"无法识别操作类型" |
| create 有标题 | `action=create` 且 title 非空 | ⚠️ 标记"缺少标题" |
| update/add_only 有 ID | `collection_id` 为有效数字 | ⚠️ 标记"缺少有效的专辑 ID" |
| 语言一致性 | 若声明语言，title/body_html 已为目标语言或已翻译 | ⚠️ 标记需翻译的字段 |
| 缺失字段 | create 任务，逐字段检查 body_html / meta_title / meta_keywords / meta_description，任意缺失即补全 | ✨ 标记需补全的字段 |
| 商品来源有效 | 有 product_ids 或可解析的搜索条件 | ℹ️ 标注"无商品条件——仅创建专辑" |
| 搜索条件可能过大 | tags/title 过于简短 | ⚠️ 标注"搜索条件过于宽泛" |
| AI 图片配置 | `gen_image` / 本地图片路径 | ℹ️ 标注配置状态 |

### 1.6 展示确认清单

> 完整模板和标记说明见 [`prompts/collection-batch-confirm.md`](../../prompts/collection-batch-confirm.md)。

---

## Phase 2：构造 + 执行

### 2.1 构造 tasks JSON

确认后，将处理完的字段（含翻译后文本、补全字段）写入 `tasks.json`。

所有 create 任务自动加 `"gen_seo": false`——因为 Phase 1 已由 Agent 完成翻译和补全，脚本无需再调用 `generateSEO()`。

```bash
node -e "const fs=require('fs');fs.writeFileSync('temp/_tasks.json',JSON.stringify([...],null,2))"
```

### 2.2 执行

```bash
node scripts/collection/batch-collection.js --file temp/_tasks.json
```

### 2.3 汇总

Agent 解析 RESULT_JSON，统计成功/失败/跳过，列出每个专辑 ID 和添加商品数。

---

## Phase 3：缓存刷新

> 所有任务已完成（N 个专辑，M 个商品）。需要刷新缓存吗？

```bash
node scripts/proxy/api-call.js GET /api/skill/base/reflush-shop-cache
```

---

## Task Schema

`batch-collection.js` 支持的字段：

### 通用字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `action` | string | `"create"` / `"update"` / `"add_only"` |
| `product_ids` | int[] | 直接指定的商品 ID |
| `search` | object | 搜索条件 |
| `products_per_batch` | int | 每批添加数，默认 200 |

### `create` 专属

| 字段 | 类型 | 说明 |
|------|------|------|
| `title` | string | **必填** |
| `body_html` | string | 描述。**Phase 1 未提供时 Agent 自动生成** |
| `meta_title` | string | SEO 标题。**Phase 1 未提供时 Agent 自动生成** |
| `meta_keywords` | string | SEO 关键字。**Phase 1 未提供时 Agent 自动生成** |
| `meta_description` | string | SEO 描述。**Phase 1 未提供时 Agent 自动生成** |
| `gen_image` | bool | AI 生成 PC 封面图（**同时自动并发生成 H5 图**） |
| `gen_h5` | bool | ⚠️ 已废弃：`gen_image=true` 时自动生成，无需显式指定 |
| `pc_image` | string | 本地 PC 图路径 |
| `h5_image` | string | 本地 H5 图路径 |
| `pc_width/pc_height/pc_kb` | int | AI PC 图尺寸覆盖（默认 1600×400 ~100KB） |
| `h5_width/h5_height/h5_kb` | int | AI H5 图尺寸覆盖（默认 800×600 ~100KB） |
| `gen_seo` | bool | 脚本端 SEO 填充。**Phase 1 已由 Agent 补全时传 false** |

### `update` / `add_only` 专属

| 字段 | 类型 | 适用 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 两者 | **必填** |
| `update_fields` | object | update | 要更新的字段 |

### `search` 子字段

| 参数 | 类型 | 说明 |
|------|------|------|
| `title` | string | 商品标题模糊搜索 |
| `status` | int | `1` 上架 / `2` 下架 |
| `tags` | string | Tag 过滤，逗号分隔 |
| `tags_type` | string | `"or"`（默认）/ `"and"` |
| `collection_ids` | string | 专辑 ID 过滤 |
| `id_begin` | int | 商品 ID 下限 |
| `id_end` | int | 商品 ID 上限 |
| `created_at_begin` | string | `YYYY-MM-DD HH:mm:ss` |
| `created_at_end` | string | `YYYY-MM-DD HH:mm:ss` |

---

## Agent action 识别规则

| 用户输入 | action | 必填 |
|----------|:------:|------|
| "创建商品专辑" + 标题 | `create` | `title` |
| "商品专辑id：X" + 仅添加商品 | `add_only` | `collection_id` |
| "商品专辑id：X" + 更新/修改字段 | `update` | `collection_id` + `update_fields` |

| 商品来源 | task 字段 |
|----------|----------|
| "添加商品id：1,2,3" | `"product_ids": [1,2,3]` |
| "商品标题包含：xxx" | `"search": {"title": "xxx", "status": 1}` |
| "商品tag为：a, b, c"（任意匹配） | `"search": {"tags": "a,b,c", "tags_type": "or"}` |
| "商品tag为：a, b, c"（全部匹配） | `"search": {"tags": "a,b,c", "tags_type": "and"}` |
| 无商品信息 | 不填 product_ids / search |

---

## Agent 执行清单

| # | 阶段 | 检查项 |
|:--:|------|--------|
| 1 | Phase 1 | 提取全局语言声明。解析 `#N` 任务 |
| 2 | Phase 1 | 语言不一致？→ Agent 翻译（铁律 #2） |
| 3 | Phase 1 | create 逐字段检查 body_html / meta_title / meta_keywords / meta_description，缺即补（铁律 #3） |
| 4 | Phase 1 | 展示确认清单（含 🈵 翻译 + ✨ 补全标记），问"确认执行？" |
| 5 | Phase 2 | 构造 tasks JSON（gen_seo=false）→ 写入 temp/_tasks.json |
| 6 | Phase 2 | `node scripts/collection/batch-collection.js --file temp/_tasks.json` |
| 7 | Phase 2 | 解析 RESULT_JSON，汇总 |
| 8 | Phase 3 | 统一询问缓存刷新 |

---

## 相关文档

| 内容 | 路径 |
|------|------|
| 创建专辑 API | [collection-create.md](./create.md) |
| 更新专辑 API | [collection-update.md](./update.md) |
| 添加商品 API | [collection-update-products.md](./update_products.md) |
| 搜索商品 API | [product-list.md](../products/api/product-list.md) |
| 刷新缓存 API | [refresh-cache.md](../shop-info/reflush_cache.md) |
| `create.js` | `scripts/collection/create.js` |
| `batch-collection.js` | `scripts/collection/batch-collection.js` |

---

## 已知坑

| # | 问题 | 规避 |
|---|------|------|
| 1 | `product/list` 是 GET 接口，参数必须用 query string。用 POST body 传参，服务端可能忽略搜索条件，返回全部数据 | `batch-collection.js` 已用 `api.get()` + query string |
| 2 | `collection/info` 是 GET 接口，参数必须用 query string。前端文档误标为 POST | `batch-collection.js` 已用 `api.get()` |
| 3 | `pageSize=200` 搜索每页返回相同数据 | `batch-collection.js` 内置 Set 去重 |
| 4 | PowerShell 传中文 JSON 乱码 | 用 `--file` 文件方式；`node -e "fs.writeFileSync(...)"` |
| 5 | Phase 1 翻译后 Agent 已补全字段，脚本端 SEO 不应重复覆盖 | tasks JSON 中 `gen_seo` 传 `false` |
| 6 | 并发执行时多个任务同 title 的 AI 生图输出文件可能重名 | 文件名已加时间戳 `_${Date.now()}` |
| 7 | 多个并发任务同时调用 AI 生图 API（curl），输出文件和网络调用互相干扰 | `batch-collection.js` 已加互斥锁（同一时间只有一个 AI 生图任务执行） |
| 8 | duomiapi 下载大图可能超过 60s 超时 | 下载超时已提高到 90s |

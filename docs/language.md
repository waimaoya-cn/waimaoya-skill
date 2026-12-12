# 多语言 (Language)

> 子文档目录：`docs/language/`。

## 概念

多语言插件提供店铺多语言前端展示和内容翻译能力。体系分三个层次：

```
插件配置 → 语言选择 → 内容翻译
```

1. **插件配置**：开关、自动切换、翻译开关、二次搜索
2. **语言选择**：从 26 种系统语言选取，保存到店铺
3. **内容翻译**：6 种实体类型 + 商品批量翻译工作流 + 商品专辑批量翻译工作流 + 自定义页面批量翻译工作流 + 博客专辑批量翻译工作流 + 博客文章批量翻译工作流

## API 一览

### 插件配置（2 个）

| 操作 | 路径 | 方法 | 何时用 | ⚠️ |
|------|------|:---:|--------|-----|
| 获取配置 | `GET /api/skill/addons-language/get` | GET | 查看当前多语言设置 | |
| 保存配置 | `POST /api/skill/addons-language/set` | POST | 修改设置 | ⚠️ 全量覆盖，先 get 再 set |

### 语言管理（3 个）

| 操作 | 路径 | 方法 | 何时用 | ⚠️ |
|------|------|:---:|--------|-----|
| 所有语言 | `GET /api/skill/addons-language/get-all-languages` | GET | 查看 26 种可选语言 | |
| 店铺已配置语言 | `GET /api/skill/addons-language/get-languages` | GET | 查看店铺当前语言 | |
| 保存店铺语言 | `POST /api/skill/addons-language/save-language` | POST | 修改店铺语言 | ⚠️ 全量替换 |

### 翻译辅助（1 个）

| 操作 | 路径 | 方法 | 何时用 |
|------|------|:---:|--------|
| 翻译语言列表 | `GET /api/skill/addons-language/get-translate-langs` | GET | 所有翻译编辑的第一步——渲染多语言输入框 |

### 内容翻译（12 个，6 对 get/save）

| 实体 | 获取 | 保存 | 翻译字段数 | 特殊参数 |
|------|------|------|:---:|------|
| 商品专辑 | [get-collection-translate](./language/get-collection-translate.md) | [save-collection-translate](./language/save-collection-translate.md) | 5 | `collection_id` + `collection_translate` 数组 |
| 博客文章 | [get-blog-article-translate](./language/get-blog-article-translate.md) | [save-blog-article-translate](./language/save-blog-article-translate.md) | 6 | `article_id` + `blog_article_translate` 数组 |
| 博客专辑 | [get-blog-collection-translate](./language/get-blog-collection-translate.md) | [save-blog-collection-translate](./language/save-blog-collection-translate.md) | 5 | `collection_id` + `blog_collection_translate` 数组 |
| 自定义页面 | [get-page-translate](./language/get-page-translate.md) | [save-page-translate](./language/save-page-translate.md) | 5 | `page_id` + `page_translate` 数组 |
| 菜单子项 | [get-menu-item-translate](./language/get-menu-item-translate.md) | [save-menu-item-translate](./language/save-menu-item-translate.md) | 1 | `menu_item_id` + `menu_item_translate` 数组 |
| 首页 SEO | [get-home-seo-translate](./language/get-home-seo-translate.md) | [save-home-seo-translate](./language/save-home-seo-translate.md) | 3 | 无 entity_id + `site_seo_translate` 数组 |

### 商品批量翻译工作流

> 入口：[language/workflow-product-translate.md](./language/workflow-product-translate.md)

五步流程：**collect → fill → body-check → translate → apply**。

| 步骤 | 做什么 | 谁执行 |
|:----:|------|------|
| ① collect | 选择商品范围（全部/按专辑/按ID）→ 收集清单 + 语言 → **展示给用户确认** | 脚本 |
| ② fill | 从 API 拉取商品原始数据，分片写入 chunk 文件 | 脚本 |
| ③ body-check | 分析 body_html 类型（代码/模板/段落/简短），决定翻译策略 | 脚本 |
| ④ translate | 逐商品逐语言翻译（title、body_html、Option/Item 规格名/值），写回分片文件 | **AI agent** |
| ⑤ apply | 翻译结果批量保存到 API | 脚本 |

**三种商品选择方式**：
- 全部商品：`--all`
- 按专辑：`--collection-id <id>`（如 369）
- 按商品ID：`--product-ids "34,23,54,22"`

**关键约束**：
- 二段式提交（collect 后必须等用户确认）
- `--lang-codes` 和 `--force` 仅 collect 阶段可用，后续固化
- 分片模式（>100 商品自动分片，每片 20 个）+ 断点续传（`--resume`）
- body_html 保留 HTML 标签只翻文本，模板代码型跳过

---

### 商品翻译数据读写 API（6 个，不是翻译引擎）

> 以下 API 只负责读取原文/已有译文和保存宿主 AI 已生成的译文，不得调用 WaiMaoYa 自动翻译。Codex 中第 ④ 步默认由当前 Codex AI 模型完成；用户明确指定其他可用 AI 模型时才切换。所有商品保存端点还会经过中央 `product-translation-policy.js`，无合规 AI 来源证明时阻断。

| API | 路径 | 方法 | 说明 |
|------|------|:---:|------|
| 获取商品翻译数据 | `GET /api/skill/addons-language/get-product-translate` | GET | 按商品一次性返回 6 组数据：主体 + Option + Item |
| 获取 Option 翻译 | [get-option-translate](./language/get-option-translate.md) | GET | 按语言分页获取全部规格名翻译（type=1），与保存 Option 配对 |
| 获取 Item 翻译 | [get-option-item-translate](./language/get-option-item-translate.md) | GET | 按语言分页获取全部规格值翻译（type=2），与保存 Item 配对 |
| 保存主体翻译 | `POST /api/skill/addons-language/save-product-translate` | POST | 保存 8 字段 + body |
| 保存 Option 翻译 | `POST /api/skill/addons-language/save-option-translate` | POST | 保存规格名称翻译 |
| 保存 Item 翻译 | `POST /api/skill/addons-language/save-option-item-translate` | POST | 保存规格值翻译 |

### 商品专辑批量翻译工作流

> 入口：[language/workflow-product-collection-translate.md](./language/workflow-product-collection-translate.md)

五步流程：**collect → fill → body-check → translate → apply-all**。

| 步骤 | 做什么 | 谁执行 |
|:----:|------|------|
| ① collect | 指定专辑范围（全部/指定ID/按标题搜索）→ 收集清单 + 语言 → 问题检测 → **展示给用户确认** | 脚本 |
| ② fill | 从 API 拉取原始数据，自动循环分片写入 chunk 文件 | 脚本 |
| ③ body-check | 分析 body_html 类型，支持目录一次性分析所有分片 | 脚本 |
| ④ translate | 逐专辑逐语言翻译 5 字段（title、body_html、meta_title、meta_keywords、meta_description），写回分片 | **AI agent** |
| ⑤ apply-all | 翻译结果并发保存到 API（默认并发 10，可调） | 脚本 |

**三种选择方式**：`--all` / `--collection-ids "342,343"` / `--keyword "Summer"`。
**脚本**：`scripts/language/translate-collection.js`。
**关键约束**：二段式提交 + 铁律 + 分片/断点续传/并发保存。

### 自定义页面批量翻译工作流

> 入口：[language/workflow-page-translate.md](./language/workflow-page-translate.md)

五步流程：**collect → fill → body-check → translate → apply-all**。

| 步骤 | 做什么 | 谁执行 |
|:----:|------|------|
| ① collect | 指定页面范围（全部/指定ID/按标题搜索）→ 收集清单 + 语言 → 问题检测 → **展示给用户确认** | 脚本 |
| ② fill | 从 API 拉取原始数据，自动循环分片写入 chunk 文件 | 脚本 |
| ③ body-check | 分析 body_html 类型，支持目录一次性分析所有分片 | 脚本 |
| ④ translate | 逐页面逐语言翻译 5 字段（title、body_html、meta_title、meta_keywords、meta_description），写回分片 | **AI agent** |
| ⑤ apply-all | 翻译结果并发保存到 API（默认并发 10，可调） | 脚本 |

**三种选择方式**：`--all` / `--page-ids "385,386"` / `--keyword "About"`。
**脚本**：`scripts/language/translate-page.js`。
**关键约束**：二段式提交 + 铁律 + 分片/断点续传/并发保存。5 字段（无 `sub_title`）。

### 博客专辑批量翻译工作流

> 入口：[language/workflow-blog-collection-translate.md](./language/workflow-blog-collection-translate.md)

五步流程：**collect → fill → body-check → translate → apply-all**。

| 步骤 | 做什么 | 谁执行 |
|:----:|------|------|
| ① collect | 指定专辑范围（全部/指定ID/按标题搜索）→ 收集清单 + 语言 → 问题检测 → **展示给用户确认** | 脚本 |
| ② fill | 从 API 拉取原始数据，自动循环分片写入 chunk 文件 | 脚本 |
| ③ body-check | 分析 body_html 类型，支持目录一次性分析所有分片 | 脚本 |
| ④ translate | 逐专辑逐语言翻译 5 字段（title、body_html、meta_title、meta_keywords、meta_description），写回分片 | **AI agent** |
| ⑤ apply-all | 翻译结果并发保存到 API（默认并发 10，可调） | 脚本 |

**三种选择方式**：`--all` / `--collection-ids "126,127"` / `--keyword "News"`。
**脚本**：`scripts/language/translate-blog-collection.js`。
**关键约束**：二段式提交 + 铁律 + 分片/断点续传/并发保存。5 字段（无 `sub_title`）。

### 博客文章批量翻译工作流

> 入口：[language/workflow-blog-article-translate.md](./language/workflow-blog-article-translate.md)

五步流程：**collect → fill → body-check → translate → apply-all**。

| 步骤 | 做什么 | 谁执行 |
|:----:|------|------|
| ① collect | 指定文章范围（全部/指定ID/按标题搜索）→ 收集清单 + 语言 → 问题检测 → **展示给用户确认** | 脚本 |
| ② fill | 从 API 拉取原始数据，自动循环分片写入 chunk 文件 | 脚本 |
| ③ body-check | 分析 body_html 类型，支持目录一次性分析所有分片 | 脚本 |
| ④ translate | 逐文章逐语言翻译 6 字段（title、summary_html、body_html、meta_title、meta_keywords、meta_description），写回分片 | **AI agent** |
| ⑤ apply-all | 翻译结果并发保存到 API（默认并发 10，可调） | 脚本 |

**三种选择方式**：`--all` / `--article-ids "481,482"` / `--keyword "Top 10"`。
**脚本**：`scripts/language/translate-blog-article.js`。
**关键约束**：二段式提交 + 铁律 + 分片/断点续传/并发保存。6 字段（含 `summary_html`）。

## 核心规则

1. **AI 模型翻译铁律（最高优先级）**：所有数据翻译必须由当前宿主 Agent 的 AI 模型直接生成。商品翻译在 Codex 中默认使用当前 Codex AI 模型；其他宿主默认使用其当前 AI 模型，只有用户明确指定另一个当前可用 AI 模型时才切换并记录实际模型。禁止第三方翻译服务/包/网页，禁止 WaiMaoYa 系统自动翻译，禁止静态词典与原文回填。获取/保存翻译数据 API 只是数据通道；普通新增/更新 API 的 `translate_type` 必须为 `3`。
2. **保存硬门禁**：翻译产物必须包含以下元数据；apply/save 前由 `scripts/language/ai-translation-gate.js` 校验来源声明、目标语言、完整率和复制原文。缺一项直接终止，不发送保存 API：
   ```json
   {
     "_translation_provenance": {
       "engine": "host_ai_model",
       "model": "实际宿主模型名称",
       "generated_at": "2026-09-04T00:00:00.000Z",
       "target_languages": ["cn", "ja"]
     },
     "_translation_invariants": {
       "main.cn.brand": "注册品牌名称，保持原文"
     }
   }
   ```
   `_translation_invariants` 仅用于品牌、SKU、URL、专名等必须不变的字段，必须逐字段说明，不能作为批量绕过开关。来源声明提供跨 Agent 的可审计契约，不宣称具备密码学证明能力。
3. **翻译编辑三步走**：翻译语言列表 → 获取翻译 → AI 模型翻译 → 保存翻译。
4. **全量替换陷阱**：`config-set` 和 `save-language` 全量覆盖，务必先 get。
5. **翻译保存模式**：传完整翻译数组，每个语言传齐所有字段，空传 `""` 不传 `null`。
6. **`lang_code` 来源**：来自 [翻译语言列表](./language/translate-langs.md) 的 `code`。
7. **商品批量翻译**：独立工作流，先确认商品范围和翻译语言，再遍历执行获取→翻译→保存。详见 [商品批量翻译工作流](./language/workflow-product-translate.md)。
8. **商品专辑批量翻译**：独立工作流，仅 5 字段（title/body_html/meta_title/meta_keywords/meta_description），二段式提交 + 分片 + 并发保存。详见 [商品专辑批量翻译工作流](./language/workflow-product-collection-translate.md)。
9. **自定义页面批量翻译**：独立工作流，仅 5 字段（title/body_html/meta_title/meta_keywords/meta_description），二段式提交 + 分片 + 并发保存。详见 [自定义页面批量翻译工作流](./language/workflow-page-translate.md)。
10. **博客专辑批量翻译**：独立工作流，仅 5 字段（title/body_html/meta_title/meta_keywords/meta_description），二段式提交 + 分片 + 并发保存。详见 [博客专辑批量翻译工作流](./language/workflow-blog-collection-translate.md)。
11. **博客文章批量翻译**：独立工作流，仅 6 字段（title/summary_html/body_html/meta_title/meta_keywords/meta_description），二段式提交 + 分片 + 并发保存。详见 [博客文章批量翻译工作流](./language/workflow-blog-article-translate.md)。

---

> 子文档目录：[docs/language/](language/)

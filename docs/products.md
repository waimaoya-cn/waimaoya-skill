# 商品管理

> 子文档目录：`docs/products/api/`。API 文档 14 个，工作流见 `docs/products/workflow-product-file-import.md`。

## 商品描述：模板装修 vs 纯 HTML

商品描述区（`body_html`）支持两种模式，由 `description_json_status` 控制：

> 🚨 **创建默认铁律**：用户未明确指定“商品描述内容部分使用模板装修”时，必须直接生成 HTML 写入 `product.body_html`，并使用 `product.description_json_status=2`。不得根据品类、示例、导入方式或 Agent 偏好自动开启装修。只有用户明确指定后，才记录会话证据并进入商品描述 DIY 工作流。

| 字段 | 值 | 说明 |
|------|:--:|------|
| `description_json_status` | `2` | 纯 HTML 模式 — 直接使用 `body_html` 字段值，忽略 `description_json` |
| `description_json_status` | `1` | 模板装修例外 — 仅在用户明确指定后，`body_html` 由 `description_json` 渲染生成 |

**`description_json` 字段**：
- `status=1` 时：Object 类型，存储各装修卡片（sections/blocks）的配置 JSON
- `status=2` 时：空数组 `[]` 或空对象 `{}`

**工作流**：默认创建不进入装修工作流，直接写语义化 HTML。用户明确指定模板装修时，先运行 `content-mode-choice.js record --entity=product` 记录会话证据，再读取 `.liquid` → 解析 schema → 构建 `description_json` → 渲染 `body_html`。

## 工作流

### 本地文件夹上传商品（单商品 / 批量）

> 用户说「上传商品」「批量上传商品」「文件夹导商品」时走此工作流。

将本地商品文件夹上传到 WaiMaoYa 系统，支持两种模式：
- **单商品模式**：直接指定商品文件夹（含图片+信息文件）
- **批量模式**：指定父文件夹，每个子文件夹 = 1 个商品

- **二段式提交**：Phase 1 遍历检查 → 汇总报告 → 用户确认 → Phase 2 执行
- **Phase 2 自动化**：AI 生成 `temp/_batch_data.json` → 执行固定脚本 `scripts/product/batch-upload.js`
- **串行处理**：商品逐个处理，单个商品内图片串行上传，避免并发超时

👉 完整流程见 **[workflow-product-file-import.md](./products/workflow-product-file-import.md) §3.1**

### 商品文件导入（任意格式 → WaiMaoYa）

> 用户说「导入商品」「文件导入商品」「Excel/CSV 导入商品」「表格导入商品」且提供的是**数据文件**（CSV/XLSX/ODS/JSON/XML/YAML/SQL/TXT 等）时走此工作流；提供的是**文件夹**（图片+info.txt）时走上面的本地文件夹上传。

- **统一入口**：任意商品数据文件 → WaiMaoYa 创建，支持文字指令（固定值/范围随机/公式/模板/条件/图片模板）
- **二段式提交**：Phase 1 分层审查（机械全量 + 抽样语义）→ 用户确认 → Phase 2 分批导入（脚本级门禁：--confirm-file 缺失/哈希不匹配 exit 4）
- **大数据量**：不拒绝大文件；流式解析 + 分批导入 + 断点续传
- **编码兼容**：UTF-8/GBK/GB18030/Big5/Shift-JIS 自动探测 + 乱码修复
- **模板路由**：检测到 WaiMaoYa/Shopify 标准 CSV 模板 → 专用脚本；校验失败降级到本工作流

完整流程见 **[workflow-product-file-import.md](./products/workflow-product-file-import.md)**

---

## API 一览

### 商品 CRUD

| 操作 | 路径 | 方法 | 详细文档 |
|------|------|------|----------|
| 商品列表 | `/api/skill/product/list` | GET | [product-list.md](./products/api/product-list.md) |
| 商品详情 | `/api/skill/product/info` | GET | [product-info.md](./products/api/product-info.md) |
| 创建商品 | `/api/skill/product/create` | POST | [product-create.md](./products/api/product-create.md) |
| 创建商品 (多语言) | `/api/skill/product/create-language-product` | POST | [product-create-language.md](./products/api/product-create_lang.md) |
| 更新商品 (全量) | `/api/skill/product/update` | POST | [product-update.md](./products/api/product-update.md) |
| 更新商品 (全量 · 多语言) | `/api/skill/product/update-language-product` | POST | [product-update-language.md](./products/api/product-update_lang.md) |
| 字段更新 | `/api/skill/product/update-columns` | POST | [product-update-columns.md](./products/api/product-update_columns.md) |
| 字段更新 (多语言) | `/api/skill/product/update-language-columns` | POST | [product-update-columns-language.md](./products/api/product-update_columns_lang.md) |
| 批量更新上下架 | `/api/skill/product/update-status` | POST | [product-update-status.md](./products/api/product-update_status.md) |
| 更新库存 | `/api/skill/product/update-stock-qty` | POST | [product-update-stock.md](./products/api/product-update_stock.md) |
| 删除商品 | `/api/skill/product/delete` | POST | [product-delete.md](./products/api/product-delete.md) |
| Google 商品分类 | `/api/skill/product/get-google-product-categorys` | GET | [product-google-categorys.md](./products/api/product-google_categorys.md) |

### 多语言翻译

| 操作 | 路径 | 方法 | 详细文档 |
|------|------|------|----------|
| 获取商品翻译数据 | `/api/skill/product/get-product-translate-data` | POST | [product-translate-get-data.md](./products/api/product-get_product_translate_data.md) |
| 保存商品翻译数据 | `/api/skill/product/save-product-translate-data` | POST | [product-translate-save-data.md](./products/api/product-save_product_translate_data.md) |

### CSV 导入

| 格式 | 检测 | 导入 | 详细文档 |
|------|------|------|----------|
| Shopify CSV | `detect-shopify-csv.js` | `import-shopify-csv.js` | [模板快速通道 §15](./products/workflow-product-file-import.md) |
| WaiMaoYa CSV | `detect-waimaoya-csv.js` | `import-waimaoya-csv.js` | [模板快速通道 §15](./products/workflow-product-file-import.md) |

> **图片相关 API** 为跨模块公用，详见 [base-image.md](./base-image.md)。
>
> **创建/更新商品涉及图片时**：必须先调用 [上传图片 API](./base-image.md#2-上传图片) 获取 `path`，再将 `path` 填入 `images[].src` 和 `variants[].image`。不可凭空填写图片路径。
>
> **请求体传递（效率优先）**：小 body（纯 ASCII，如删除/改状态/改库存）用 stdin 管道 `'{"id":1}' | node scripts/proxy/api-call.js POST /path`，不建临时文件；含中文或大 body（商品创建/全量更新/翻译保存）用 `--data body.json` 文件。不要依赖命令行直接传 JSON（引号可能被 shell 剥离）。

---

## 1. 商品列表

`GET /api/skill/product/list` — [详细文档](./products/api/product-list.md)

**何时用**：浏览/搜索商品、获取商品 ID 用于后续操作。

查询参数（全部选填）：`pageNum` `pageSize` `title` `status` `collection_ids` `tags` `tags_type` `id_begin` `id_end` `created_at_begin` `created_at_end`

支持 ID 区间（`id_begin` / `id_end`）和时间区间（`created_at_begin` / `created_at_end`）过滤，时间格式 `YYYY-MM-DD HH:mm:ss`。

```
node scripts/proxy/api-call.js GET "/api/skill/product/list?pageNum=1&pageSize=20&title=lamp&status=1"
```

---

## 2. 商品详情

`GET /api/skill/product/info` — [详细文档](./products/api/product-info.md)

**何时用**：查看单个商品完整数据、更新前获取现有数据。

参数：`id`（必填）

返回商品全集：`variants`（含 VIP 价格）`options` `images` `videos` `mergeimages` `payafteruse` `glasses_attr` 等。

```
node scripts/proxy/api-call.js GET "/api/skill/product/info?id=4625"
```

---

## 3. 创建商品（普通）

`POST /api/skill/product/create` — [详细文档](./products/api/product-create.md)

**何时用**：新增商品，文本字段使用普通字符串格式。

必填：`product.title` `product.type` `images[]` `variants[]`（`product.body_html` 为选填，商品文件导入时为空默认生成极简描述）

创建时若用户没有明确指定模板装修，payload 必须包含 `product.description_json_status=2`；统一 API 客户端也会自动规范为 2。模板 payload 没有当前会话的用户明确指令证据时会被阻断。

多规格还需 `options[]`。新增时不传子实体 `id`。

> **图片流程**：先调用 [上传 API](./base-image.md#2-上传图片) 获取 `path` → 填入 `images[].src` 和 `variants[].image`。
> **变体图片约束**：`variants[].image` 路径必须存在于 `images` 数组中，否则保存失败。
> **批发价格 (wholesale_price)**：字段位于 `variants[].wholesale_price`，格式为 `[{"qty":2,"price":"45.88"},{"qty":5,"price":"41.88"}]`。qty 为起购数量（int），price 为该数量及以上的单价（string）。按 qty 升序排列。

返回 `data.product_id`。

```
node scripts/proxy/api-call.js POST /api/skill/product/create --data body.json
```

---

## 4. 创建商品（多语言）

`POST /api/skill/product/create-language-product` — [详细文档](./products/api/product-create_lang.md)

**何时用**：新增商品，文本字段需要多语言翻译。

多语言格式：`{"default": "默认文本", "languages": {"cn": "中文", ...}}`

多语言字段包括：`title` `sub_title` `body_html` `meta_title` `meta_keywords` `meta_description` `options[].name` `options[].items` `variants[].option1/2/3`

其他必填项和约束与 [普通创建](#3-创建商品普通) 一致。

内容模式同普通创建：默认直接 HTML + `description_json_status=2`；模板装修必须由用户明确指定并通过会话证据门禁。

返回 `data.product_id`。

```
node scripts/proxy/api-call.js POST /api/skill/product/create-language-product --data body.json
```

---

## 5. 更新商品（全量 · 普通）

`POST /api/skill/product/update` — [详细文档](./products/api/product-update.md)

**何时用**：修改已有商品完整信息（普通文本字段）。

必填：`product.id`（其他参数结构与创建一致）

> **更新原则**：先通过 [详情 API](#2-商品详情) 获取完整数据 → 修改 → 提交完整数组（已有子实体带 `id`，新增不带）。
> **批发价格** 同样位于 `variants[].wholesale_price`，格式：`[{"qty":2,"price":"45.88"}]`。

返回 `data.product_id`。

```
node scripts/proxy/api-call.js POST /api/skill/product/update --data body.json
```

---

## 6. 更新商品（全量 · 多语言）

`POST /api/skill/product/update-language-product` — [详细文档](./products/api/product-update_lang.md)

**何时用**：修改已有商品完整信息（多语言文本字段）。

多语言字段与 [多语言创建](#4-创建商品多语言) 一致。

必填：`product.id`，更新原则同上。

返回 `data.product_id`。

```
node scripts/proxy/api-call.js POST /api/skill/product/update-language-product --data body.json
```

---

## 7. 字段更新（普通）

`POST /api/skill/product/update-columns` — [详细文档](./products/api/product-update_columns.md)

**何时用**：只改个别字段，不需要传完整的 images/variants/options。

参数：`id`（必填）+ 要更新的字段（`title` `sub_title` `spu` `body_html` `meta_title` `meta_keywords` `meta_description` `status` `virtual_sales_count` `vendor`）。

只更新传入的字段，未传入保持原值。传空字符串 `""` 或 `null` 视为不更新。

```
'{"id":4932,"status":2}' | node scripts/proxy/api-call.js POST /api/skill/product/update-columns
```

---

## 8. 字段更新（多语言）

`POST /api/skill/product/update-language-columns` — [详细文档](./products/api/product-update_columns_lang.md)

**何时用**：只改个别字段，文本字段使用多语言格式。

多语言字段包括：`title` `sub_title` `body_html` `meta_title` `meta_keywords` `meta_description`

普通字段（`spu` `status` `vendor` 等）可混合传入。传空值视为不更新。

```
node scripts/proxy/api-call.js POST /api/skill/product/update-language-columns --data temp/body.json
# temp/body.json: {"id":4932,"title":{"default":"New Title","languages":{"cn":"新标题"}}}
```

---

## 9. 批量更新上下架

`POST /api/skill/product/update-status` — [详细文档](./products/api/product-update_status.md)

**何时用**：批量上架或下架多个商品。

参数：`ids`（int[]，必填）+ `status`（`1` 上架 / `2` 下架，必填）

```
'{"ids":[4932,4931],"status":1}' | node scripts/proxy/api-call.js POST /api/skill/product/update-status
```

---

## 10. 更新库存

`POST /api/skill/product/update-stock-qty` — [详细文档](./products/api/product-update_stock.md)

**何时用**：更新商品各规格的库存数量。

参数：`product_id`（必填）+ `variant_stocks`（必填，数组，每项含 `variant_id`/`sku` + `qty`）。

> ⚠️ `qty` 为**直接覆盖**，非增量。每个子项 `variant_id` 和 `sku` 至少一个存在值。

```
'{"product_id":4932,"variant_stocks":[{"sku":"SKU001","qty":333}]}' | node scripts/proxy/api-call.js POST /api/skill/product/update-stock-qty
```

---

## 11. 删除商品

`POST /api/skill/product/delete` — [详细文档](./products/api/product-delete.md) | 通用一次性确认门禁：`mutation-policy.js`

**何时用**：批量删除商品。

> ⚠️ **删除操作不可逆。** 每一次删除请求都必须经过与当前会话、API、请求体哈希绑定的一次性确认。

```
# Step 1: 首次调用会返回 NEED_CONFIRM 和 challenge 文件，且不会执行删除
node scripts/proxy/api-call.js POST /api/skill/product/delete --data=temp/delete-products.json

# Step 2: 向用户展示删除 ID，获得明确确认后确认 challenge
node scripts/base/confirm-operation.js --challenge=<challenge文件>

# Step 3: 完全相同的请求携带一次性确认文件执行
node scripts/proxy/api-call.js POST /api/skill/product/delete --data=temp/delete-products.json --confirm-file=<challenge文件>
```

---

## 12. Google 商品分类

`GET /api/skill/product/get-google-product-categorys` — [详细文档](./products/api/product-google_categorys.md)

**何时用**：商品 Google Feed 需要填写 `google_product_category`（google 分类）时。

> ⚠️ **返回全量分类（数万条）**：调用后必须用脚本过滤关键词，禁止把全量响应带入对话。过滤方法见 [详细文档](./products/api/product-google_categorys.md)。

---

## 13. 商品多语言翻译

> 🚨 **商品翻译铁律**：Codex 环境默认由当前 Codex AI 模型直接生成全部译文；用户明确指定另一个当前可用 AI 模型时才切换。禁止 WaiMaoYa 系统自动翻译和第三方翻译服务。下列 get/save API 只是读取待翻译数据和保存 AI 结果；商品保存请求缺少 `_translation_provenance.engine="host_ai_model"` 时会被中央门禁阻断。

单商品翻译（官方新 API，需启用多语言插件）：

1. `POST /api/skill/product/get-product-translate-data` — [文档](./products/api/product-get_product_translate_data.md)，传 `product_id`（+ 可选 `force` / `translate_lang_codes`），得到按语言分组的待翻译数据
2. 当前 Codex AI 模型翻译（或用户明确指定的其他可用 AI 模型）；`body_html` 保留 HTML 标签只翻文本，规格名称/子项必须翻译，并记录 `_translation_provenance`
3. `POST /api/skill/product/save-product-translate-data` — [文档](./products/api/product-save_product_translate_data.md)，按同结构回填保存

```bash
# body.json: {"product_id":7150,"force":true,"translate_lang_codes":["cn","ja"]}
node scripts/proxy/api-call.js POST /api/skill/product/get-product-translate-data --data body.json
# → 翻译后
node scripts/proxy/api-call.js POST /api/skill/product/save-product-translate-data --data body.json
```

> **批量翻译**（>1 个商品）走 [多语言翻译工作流](./language/workflow-product-translate.md)：二段式确认、分片、断点续传，不要用单商品 API 逐个循环。

> **商品创建/更新时的多语言**：create-language / update-language / update-language-columns 直接提交多语言数据，与上述翻译流程二选一，不要混用。

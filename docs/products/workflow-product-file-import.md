# 商品文件导入（任意格式 → WaiMaoYa）

> 别名：商品文件导入、表格导入商品、Excel/CSV 导入商品、文件导入商品、任意格式导入商品
>
> 创建 API：[product-create.md](./api/product-create.md) ｜ 图片上传：[base-images/upload.md](../base-images/upload.md)
>
> 统一入口：本工作流是「任意商品数据文件 → WaiMaoYa 商品创建」的**唯一通用入口**。检测到 WaiMaoYa/Shopify 标准 CSV 模板时，转现有专用脚本（见「模板路由」）。

## 1. 何时使用

用户提到以下任一场景，进入本工作流：

- 「导入商品」「批量导入商品」「把这份表导入 WaiMaoYa」「上传商品」「批量上传商品」「文件夹导商品」（本地文件夹场景见 §3.1）
- 提供 CSV / TSV / XLS / XLSX / ODS / JSON / XML / YAML / SQL / TXT / MD / HTML 等商品数据文件
- 提供「商品数据文件 + 文字指令」（如「价格 44-99 之间随机」「划线价一律为价格的 1.5 倍」「图片用 https://img.com/{SKU}.jpg」）
- 文件很大（几百 MB / 几十万行）也不拒绝，走大数据量机制

**注意**：本工作流本质是**商品创建**，不是更新。用户数据中的 `id` / `product_id` 一律丢弃；更新需求转现有商品更新工作流。

## 2. 场景一览（统一入口）

本工作流是商品导入**唯一权威入口**，按数据形态路由：

| 场景 | 数据形态 | 处理通道 | 执行器 |
|------|----------|----------|--------|
| 表格文件 | CSV / TSV / XLS / XLSX / ODS | 通用通道（表格类统一） | 统一管线（parse → map → validate → import-file） |
| 结构化文件 | JSON / XML / YAML / SQL | 通用通道 | 统一管线 |
| 纯文本 | TXT / MD / HTML | 通用通道（AI 识别记录边界） | 统一管线 |
| 本地文件夹 | 文件夹 + 图片 + info.txt | 文件夹场景（见 §3.1） | batch-upload.js（兼容）/ 统一管线 `--image-root`（推荐） |
| 标准模板 | Shopify / WaiMaoYa 标准 CSV | 模板快速通道（见 §15） | detect/import-shopify-csv.js、detect/import-waimaoya-csv.js |

> 通用能力（二段式确认点、图片校验、SKU/Meta 生成、乱码/编码、大文件分层审查、测试商品清理与核对）对**所有场景**统一生效。

## 3. 支持格式（能力矩阵）

| 类别 | 格式 | 支持程度 | 解析方式 |
|------|------|----------|----------|
| 表格类（统一通道） | CSV / TSV / XLS / XLSX / ODS | ✅ 完整支持（第一优先） | `parse-file.js`：CSV/TSV Node 流式（自动分隔符/编码、跨行引号字段容错、完整性告警、`--max-rows` 预览）；XLS/XLSX/ODS 用 Python（openpyxl/pandas），多 sheet、表头定位、公式取缓存值、合并单元格、维度损坏自动回退 |
| 结构化 | JSON | ✅ 完整支持（建议 <300MB，更大请转表格） | `parse-file.js` 直接解析 |
| 结构化 | XML | ✅ 完整支持（建议 <100MB） | 简易节点解析，建议抽样核对 |
| 结构化 | YAML | 🟡 尽力支持 | 输出原文由 AI 解析记录结构 |
| 数据库 | SQL 导出（INSERT） | 🟡 尽力支持 | 提取 INSERT 表/列/行；无法解析标记「待审查」；数据库直连不在范围 |
| 纯文本 | TXT / MD / HTML | 🟡 尽力支持（须有明确记录边界，>200 条提示转表格） | 按段落输出，由 AI 识别商品边界；无明确边界一律待审查 |

| 本地文件夹 | 图片 + info.txt（文件夹场景） | ✅ 完整支持 | 见 §3.1：统一管线 `--image-root`（推荐）/ `batch-upload.js`（兼容） |

**兜底**：不支持的格式/无法解析的数据 → 明确告知「当前 skill 不支持该格式/无法解析」，引导用户另存为 CSV/Excel 后导入，禁止硬猜。

### 3.1 本地文件夹上传场景（原 workflow-batch-upload）

**何时用**：用户说「上传商品」「批量上传商品」「文件夹导商品」且提供的是本地文件夹（图片 + 信息文本）。

**两种模式**
- **单商品模式**：文件夹直接含图片 + 信息文件（无子文件夹）→ 按 1 个商品处理。
- **批量模式**：父文件夹含多个子文件夹 → 每个子文件夹 = 1 个商品。

```
批量模式结构示例：
产品数据/
├── 商品A/（main.jpg, detail1.jpg, info.txt）
├── 商品B/（photo.jpg, data.txt）
└── 商品C/
```

**info.txt 字段规范**（`.txt`/`.md` 等文本，中英文皆可；末尾可附加要求指令，如「描述生成英文 SEO」「自动生成 3 个 tag」）

| 字段 | 必填 | 示例 |
|------|:---:|------|
| 标题 | ✅ | 夏季碎花连衣裙 |
| 价格 | ✅ | 129.00 |
| 重量 | ✅ | 350（默认 g） |
| 重量单位 | 默认 g | g/kg/lb/oz |
| 库存 | 默认 999 | 500 |
| 划线价 / 成本价 | 选填 | 199.00 / 89.00 |
| 描述 | 选填 | 缺失时按 88.txt 数据补全生成 |
| 规格 | 选填 | Color(白,黑), Size(S,M,L) |
| 批发价格 / SKU / 品牌 | 选填 | 2个：26.99 / DRESS-001 / MG |
| 主图指定 | 选填 | main.webp（默认第一张） |
| Tag / 状态 / 要求指令 | 选填 | 自动生成 3 个 tag |

**Phase 1（只读遍历）**
- 确认路径存在，扫描子文件夹判断「批量 / 单商品」模式。
- 每商品检查：图片文件（jpg/jpeg/gif/png/webp，至少 1 张，本地路径存在 + 内容校验）、信息文件字段完整性、规格与变体一致性（冲突 = ❌）。
- 输出：<10 个商品逐文件夹展示；≥10 个只给汇总 + ❌ 列表（❌ 无图片 / 无价格 / 缺字段 / 数据冲突）。
- 图片必须本地文件（不可 AI 生图）；主图缺失 = 商品无效。

**Phase 2（用户确认后）**
- **推荐路径（统一管线）**：info.txt 作为文本指令源 → AI 映射 → apply-rules → validate → `import-file.js`（传 `--image-root=<商品根目录>`，本地图片按内容校验后上传）。
- **兼容执行器**：AI 生成 `temp/_batch_data.json` → `node scripts/product/batch-upload.js temp/_batch_data.json`（串行处理、逐张上传图片、variant.image 映射、调用创建 API、✅/❌ 统计；exec 建议 `timeout≥120`）。
- 铁律/确认点/图片校验/测试商品清理与通用通道一致（二段式、标题+图片必填、SKU/Meta 生成确认点、清理与核对）。

## 4. 数据来源：文件 + 用户文字指令

数据来源 = 文件数据 + 用户文字指令。指令可来自对话消息，也可来自同目录说明文件（如 `说明.txt`、`info.md`、用户贴入的文本）。

**指令类型**：

| 类型 | 示例 | 说明 |
|------|------|------|
| 固定值 | 「价格统一 99」 | 直接赋值 |
| 范围随机 | 「价格 44-99 之间随机」 | 每个商品独立取值、含边界、默认两位小数；Phase 1 生成具体值并落盘，Phase 2 复用，不重复随机 |
| 公式推导 | 「划线价一律为价格的 1.5 倍」 | 支持 `+ - * / ( )` 与字段引用，如 `price * 1.5` |
| 字符串模板 | 「SKU = 货号-颜色-尺码」 | 支持 `{字段}` 占位符 |
| 条件规则 | 「库存为空时默认 0」 | `when: missing → 值` |
| 图片 URL 模板 | 「图片用 https://img.com/{SKU}.jpg」 | 生成 images 数组 |

**优先级**：用户文字指令 > 表格字段值。覆盖项列入报告「指令应用清单」，无需逐项确认但必须可见。

**边界（铁律 4）**：
- 指令只解决用户**明确指到**的字段，不得扩散（用户只说价格随机，不得顺手随机库存）。
- 指令语义影响结果时（如「价格定在 44 左右」），列入「需要确认」，AI 不得自行消歧。
- 随机/推导/自动生成的结果在报告中显著标注来源（`rule:random`、`rule:formula`、`ai:autoSku`、`ai:minimalBody`）。
- 「划线价 = 价格 × 1.5」类虚高原价规则附合规风险提示，是否执行由用户决定。

## 5. 全局铁律（11 条）

1. **二段式提交 + 确认门禁（技术强制）**：「导入商品」只启动 Phase 1 审查；审查报告生成后**必须停止**，完整呈现报告并等待用户完整意图词确认（如「确认导入」；「嗯/好」不算）。导入必须经脚本级门禁：`report.js` 生成报告与 `_report.md.sha256` → 用户确认 → `make-confirm.js` 生成 `temp/_confirm.json` → `import-file.js --confirm-file=temp/_confirm.json` 才允许调用创建 API；确认文件缺失 / 无效 / 报告哈希不匹配时执行器 **exit 4 拒绝导入**。任何未经确认门禁调用 WaiMaoYa 创建 API 的行为 = 违规。Phase 1 产物全部落盘 `temp/`；确认后数据锁定，任何修改须重新生成中间文件并重新确认；小批量（≤10 个且无问题）可简化报告内容，但门禁流程不豁免。
2. **Phase 1 只读**：禁止调用任何 WaiMaoYa 写 API（创建/更新/删除）。允许的读 API：店铺信息/插件状态（[shop-info/init.md](../shop-info/init.md)）、专辑列表（[collections/list.md](../collections/list.md)）、标签列表（[product-tag/list.md](../product-tag/list.md)）、图片列表（[base-images/list.md](../base-images/list.md)）、商品列表（[product-list.md](./api/product-list.md)，可选 SKU 预查重）。本地预处理（图片下载到 `temp/`、生成中间文件）允许。
3. **导入默认创建**：`id`/`product_id` 一律丢弃，禁止根据 id 自动更新。用户明确要求「更新已有商品」时，转现有商品更新工作流（先 info 取全量 → 修改 → update），并单独确认匹配规则。本工作流工具链 v1 仅创建。
4. **禁止猜测，用户指令视为数据**：文件未提供的字段，凡用户以文字明确给出固定值/范围/公式/模板/条件的，按指令执行并标注来源；指令不得扩散、歧义须确认。AI 生成字段（自动 SKU、极简描述）须标注并纳入默认选项；meta/tags 默认不生成。省略 API 系统默认字段（status/inventory_police/weight 等）不算补造数据。
5. **分层完整审查 + 预校验**：全量机械校验（必填、规范化、一致性、编码/乱码、结构）+ 统计摘要 + 分层抽样语义审查；抽样率在确认时明示。导入前对全量请求体执行 dry-run/`--validate`（大文件按批）。
6. **标题+图片为识别核心**：`title`/`images`（创建 API 必填）任一缺失且无指令补充 → 必须修复、不导入。图片来源按「先探测后确认」处理；默认方式二 img_url 直传（服务器下载存储；禁止先下载后上传；可直接使用 URL，提示外链风险）；主图失败=商品失败，非主图失败=警告继续。
7. **Options/Variants 整体校验**：option 判定（取值数 >1 且商品间有变化才可能是 option；全表单值 → 普通字段；多值但每商品一行 → 属性列，需确认）；position 仅 1-3 且不重复（超过 3 维须确认合并或拒绝）；variants 的 option 值必须存在于对应 items；未覆盖组合提示为「建议处理」；单规格行与多规格行并存 = 必须修复（结构冲突）。
8. **问题分级 + 默认选项**：必须修复（缺标题/缺图/缺必填且无指令/价格格式错误/关键字段乱码/结构无法确定）／需要确认（字段含义不明、切分不确定、规则歧义、超 3 维规格、非关键列乱码）／建议处理（描述缺失、handle 缺失、SKU 重复风险、未覆盖组合）。每个「需要确认」项带预设默认选项；**默认策略包不处理必须修复项**；用户确认导入 = 接受全部默认选项。
9. **不合格不导入**：整体确认后仍只导入通过审查的商品，不合格/跳过项写入报告。大文件语义抽样未覆盖部分由机械校验全量兜底 + 导入失败档案/失败重导闭环。
10. **报告 + 断点 + 失败重导**：报告含总商品/成功/失败/跳过；成功统计 + 标题/ID 列表落盘，失败与跳过明细（商品+SKU+原因+API 返回）落盘；进度文件按商品状态记录（success/fail/skipped + product_id），断点续传只处理未完成项；`--resume-failed` 幂等重导（已传图片不重传）。
11. **大数据量机制**：不拒绝、不卡死。流式解析、分层抽样审查、分批导入（默认 500/批或 60s）、断点续传；AI 只读摘要+抽样（≤约 100 行 + 统计），任何情况不通读大文件。

## 6. 二段式工作流

### Phase 1：审查（只读，禁止 WaiMaoYa 写操作）

```
收集文件与文字指令
  → parse-file.js（编码探测/解码 + 乱码修复 + 流式解析）→ _parsed.ndjson
  → summarize.js（统计摘要 + 分层抽样）→ _summary.json          ← AI 只读此文件
  → AI 商品切分（关联字段聚合、空值继承；与字段识别迭代进行）
  → AI 字段映射（参考 field-aliases.json）→ _mapped.ndjson
  → AI 解析文字指令 → _rules.json
  → apply-rules.js（应用指令 + 规范化 + 自动 SKU/极简描述）→ _enriched.ndjson / _products.ndjson
  → validate-data.js（全量机械校验）→ _report.json + _issues.ndjson
  → 生成审查报告（一屏化：统计 + 风险 + 阻塞项 + 映射表 + 默认选项 + 抽样声明）
  → 停止执行，等待用户确认
```

### 确认环节（用户必须回复完整意图词）

```
商品导入审查完成
总商品：328 ｜ 可直接导入：301 ｜ 必须修复：21 ｜ 需要确认：6

【确认点清单】（8 项；回复「确认导入」= 接受全部推荐默认，也可逐项修改后确认）
1. 图片 URL 处理：默认 方式二 img_url 直传（服务器下载存储，稳定）｜ 可选 直接使用 URL（快，依赖外链）
2. 图片下载并发：默认 10（5-20）｜ 图片上传全局并发：默认 5（1-10，所有商品上传统一封顶）
3. 分类自动匹配专辑：默认 开启（精确匹配直接映射，包含匹配需确认；不创建专辑）
4. SKU 自动生成：本表 SKU 列可能为空。默认「不生成（SKU 留空）」。可选：生成（SPU-规格-序号，如 82530105829535266-红色-M-001）/ 生成（规格-序号）/ 生成（SPU-序号）/ 自定义模板
5. Meta/描述自动生成：默认 开启（88.txt 数据补全，缺失才生成、禁止虚构）｜ 可选 关闭（缺失字段省略）
6. 商品导入并发：默认 5（建议 1-20，按服务器规格）
7. 库存缺失默认：0（不虚构；可指定其他值如 9999）
8. 导入范围：小文件全部；≥500 商品分批（30/批）并建议先试导前 10-20 个

【必须修复】（默认策略不处理，需先解决）
- 7 个商品缺少价格
- 12 个商品缺少图片

【需要确认】（均带默认选项，确认导入即接受）
- 字段含义待确认：Type → 默认按「商品类型」忽略该列
- 规格维度 4 个（超过 API 上限 3）→ 默认暂停询问

【映射表】（表头 → WaiMaoYa 字段，完整映射见报告文件）
商品名称 → title ｜ 货号 → variants[].sku ｜ 销售价 → variants[].price ｜ …

【指令应用清单】
- price：用户指令「44-99 随机」→ 已生成具体值（样本：79.91）
- compare_at_price：公式 price×1.5 → 119.87

【抽样声明】机械校验 100% 全量 + 语义抽样审查（抽样率 1%，约 50 行）

回复「确认导入」开始导入；或逐项修改后确认（如「SKU 不自动生成」「分类匹配关闭」「图片用 URL」）。
```

### Phase 2：导入（用户确认后）

```
node scripts/product-file-import/import-file.js temp/_products.ndjson
  [--dry-run] [--validate] [--confirm-file=temp/_confirm.json] [--pilot=N] [--resume-failed] [--chunk-size=500]
  [--use-network-images] [--img-concurrency=N] [--upload-concurrency=N] [--import-concurrency=N] [--rate-limit=N/s]
  [--image-root=<本地图片根目录>] [--progress=temp/_progress.json]
```

> 并发说明：商品导入并发 `--import-concurrency` 默认 **5**、图片上传并发 `--img-concurrency` 默认 **5**，用户可在确认点自定义（建议 1-20）。商品间并行、商品内图片并发上传；同一图片自动去重（在途去重 + 缓存复用），不会重复上传；`--rate-limit=N/s` 可对全部 API 调用限速。
>
> ⛔ **门禁**：非 `--dry-run`/`--validate` 的真实导入必须携带 `--confirm-file=temp/_confirm.json`（report.js 生成报告 + make-confirm.js 生成确认文件）；缺失 / 无效 / 哈希不匹配 → **exit 4**。

执行内容：图片去重缓存上传 → 构建创建请求体（严格按 product-create.md）→ 分批调用 `POST /api/skill/product/create` → 进度落盘 → 输出导入报告（成功/失败/跳过 + 失败明细 + API 返回）。

**导入报告模板**：

```
┌─────────┬────────┐
│ 总商品   │ 301    │
│ 成功     │ 298    │
│ 失败     │ 2      │
│ 跳过     │ 1      │
│ 耗时     │ 5m12s  │
└─────────┴────────┘
失败明细（全量落盘 temp/failed/pfi-*/）：
- 夏季连衣裙 A03｜图片上传失败｜HTTP 404
- 男士Polo B02｜创建失败｜API 100701001: ...
```

### 6.1 确认点清单（Phase 1 报告必含）

| 确认点 | 推荐默认 | 备选 | 影响 |
|--------|----------|------|------|
| 图片 URL 处理 | 方式二 img_url 直传到店铺（服务器下载存储，稳定） | 直接使用 URL（快，依赖外链） | 主图失败=商品失败；非主图失败=警告继续 |
| 图片下载/上传并发 | 下载 10（5-20）；上传全局 5（1-10） | 自定义 | 上传全局封顶，避免「商品并发×图片并发」失控 |
| 分类自动匹配专辑 | 开启：名称精确（忽略大小写）直接映射 | 包含匹配需确认；关闭 | 只匹配已存在专辑，不创建；未匹配不映射 |
| SKU 自动生成 | 不生成（SKU 留空） | 生成（SPU-规格-序号）/ 生成（规格-序号）/ 生成（SPU-序号）/ 自定义模板 | 生成项标注 ai:autoSku；导入内唯一、≤90、不以 `-` 开头 |
| Meta/描述生成 | 开启（88.txt 数据补全，缺失才生成、禁止虚构、标注 ai_generated） | 关闭（缺失字段省略） | 已有数据保留（source=imported） |
| 商品导入并发 | 5（建议 1-20，按服务器规格） | 自定义 | 在途去重 / 限速 / 熔断 / 重试保证安全稳定 |
| 库存缺失默认 | 0（不虚构） | 可显式指定其他值（如 9999） | 显式指定后才按指定值 |
| 导入范围 | 小文件全部；≥500 分批（30/批）并建议先试导 10-20 个 | 自定义 | 分批 / 断点 / 失败重导兜底 |

用户回复「确认导入」= 接受全部推荐默认；也可逐项修改后确认（如「SKU 不自动生成」「分类匹配关闭」「图片用 URL」「并发改为 8」）。**任一确认点未经确认，禁止进入 Phase 2。**

### 6.2 确认门禁（技术强制，脚本级）

```
1. node scripts/product-file-import/report.js … --out=temp/_report.md
   → 生成审查报告 + temp/_report.md.sha256（报告哈希）
2. 【停止】完整呈现报告，等待用户回复完整意图词（「确认导入」或逐项修改后确认）
3. 用户确认后：node scripts/product-file-import/make-confirm.js temp/_report.md --word=确认导入
   → 生成 temp/_confirm.json（reportFile + reportHash + 确认词 + 时间戳）
4. 导入：node scripts/product-file-import/import-file.js temp/_products.ndjson --confirm-file=temp/_confirm.json …
```

- `--dry-run` / `--validate` 为预演模式，不受门禁限制（不调用创建 API、不写进度文件）。
- 非预演导入缺失 `--confirm-file`、确认文件无效、或当前报告哈希与确认文件记录不一致 → 执行器打印错误并 **exit 4**。
- 报告重新生成后旧确认文件即失效（哈希不匹配），必须重新确认——杜绝「数据已变更却拿旧确认导入」。

## 7. 分层审查机制（大文件）

- **全量机械校验**（脚本，覆盖 100% 行）：必填、格式、规范化、一致性、唯一性、结构对应，不依赖 AI。
- **统计摘要**（脚本）：行数、列缺失率、字段值分布、重复项、**字段级异常率**——映射错误会自动暴露（价格列被映射到库存会在大量行同时报错）。
- **分层抽样**（AI 只读）：表头后前 20 行 + 随机 50 行 + 校验器异常样本前 20 条 + 空值/极值边界行；超大文件按抽样率（默认 min(500, 1%)）。
- **抽样边界声明**：确认时明示「抽样审查 + 机械全量校验，抽样率 X%」；语义错误漏网由机械统计暴露 + 失败档案/失败重导兜底。
- 任何情况下 AI 不通读大文件；审查产物全部落盘 `temp/`。

## 8. 表格类细节（CSV/Excel 第一优先）

- 多 sheet：默认第一个，`--sheet=N|名称` 指定；存在多个候选 sheet 时报告提示确认。
- 表头定位：跳过前置说明行/空行，按「非空率高、列类型混合」特征自动识别表头行；找不到表头 → 待审查。
- 公式单元格：openpyxl `data_only` 取缓存值；无缓存值标为空并在报告中提示，不猜值。
- 合并单元格：取左上值，其余按空值继承规则（与多行聚合一致）。
- 分隔符自动识别（逗号/分号/制表符）。
- CSV 引号容错（RFC4180 兼容）：仅字段开头的引号视为引用开始，跨行引号字段正常合并，字段中间的引号按字面量处理（容错未转义的 HTML 属性引号）；容忍结尾多余逗号（尾部空字段）。
- CSV 完整性检查：解析后统计字段数多于表头的行，超过 2% 时在 NDJSON 末尾输出 `warn` 行（code=csv_field_count_mismatch）提示人工核对或重新导出。
- 模板图片行归属：WaiMaoYa/Shopify 导出中「仅含 Image Src/Position、无 Handle」的图片行，按文件顺序归属到前一个商品，不作为独立商品或变体行。
- HTML 解析保留 <img src> 的图片地址（提取为文本行），HTML 商品表的图片可被识别。
- SQL 元组解析自动去掉外层括号与引号（INSERT VALUES 首末段），图片/价格等字段值正确还原。

## 9. 编码与乱码

- 编码探测优先级：BOM → 严格 UTF-8 → GB18030（覆盖 GBK/GB2312）→ Big5/Shift-JIS/EUC-KR 评分 → Latin-1 兜底并标记「编码不确定」。
- 支持 `--encoding=auto|utf-8|gbk|gb18030|big5|shift_jis|utf-16le|utf-16be|latin1` 手工指定。
- 乱码检测：替换符 U+FFFD、异常控制字符、私用区、典型乱码（锟斤拷型、Ã© 型、ä¸­æ–‡ 型）。
- 可逆乱码自动修复并在报告标注「已修复（原编码 X → 实际编码 Y）」；不可修复 → 文件级标记「必须修复」或行级标记。
- 分级：标题/SKU 等关键字段乱码 = 必须修复；非结构、非必填列乱码 = 需要确认（默认忽略该列值）。
- 编码信息写入解析摘要（`encoding`/`encodingConfidence`/`decodeErrors`/`garbledSamples`）。

## 10. 图片机制

- **去重缓存**：同源图片（URL/文件路径 MD5）只上传一次，其余商品复用 path；失败重导不重传。
- **总量预估**：导入前按总图数 × 平均大小估算上传量与耗时，超大图量给分批建议。
- **上传并发控制**：图片上传全局并发 --upload-concurrency（默认 5，1-10），所有商品的上传统一封顶，避免「商品并发 × 图片并发」失控；连续上传失败自动降并发（--img-concurrency 兼容保留，URL 方式二由服务器下载，不再本地并发下载）。
- **先探测后确认**：URL 做可达性检查；本地相对路径按「CSV 所在目录 → 工作区 → 常见图片目录」推断根目录；探测成功 → 报告给出推断，失败 → 才询问。
- **URL 图片默认走方式二**（`POST /api/skill/base-image/upload` 传 `img_url`，服务器下载并存储，得 path 再填 `images[].src`）；**禁止先下载到本地再 base64 上传（慢）**。本地图片走方式一（base64）。`--use-network-images` 仍可直接使用外链 URL（提示外链风险）。
- 按店铺 `upload_img_max_size` / `upload_img_allow_types` 预检（来自 [base-images/list.md](../base-images/list.md)）。
- 主图（position=1）失败 = 商品失败跳过；非主图失败 = 警告并继续（**失败图片不进入创建请求体**，不会回退填入原始无效 URL）。
- **图片校验规则（表格中图片路径填写后必须验证）**：
  1. 本地路径：验证文件存在、后缀为 `jpg/jpeg/gif/png/webp`、且**文件内容（魔数）**确为图片；不满足 = 必须修复。
  2. URL：验证 URL 可达且内容为图片（HTTP 状态 + Content-Type/魔数）；不可用或不是图片 = 需要确认。
  3. URL 上传（用户提供 URL）：走方式二 `img_url` 直传（服务器下载存储并校验），**禁止本地先下载再 base64 上传**；本地图片仍按魔数验证格式。
  4. 表格内嵌入图片 / 纯文件名（非本地路径、非 URL）：无法导入，提示用户改用本地图片路径或 URL 格式（或提供图片基础 URL 拼接）。
- 变体图约束：`variants[].image` 必须存在于 `images` 数组中。
- 嵌入图片不支持：报价单等文件把图片作为**嵌入对象**（非 URL 单元格）时，openpyxl 不返回单元格值，此类图片无法作为 `images` 导入；需用户提供图片 URL，或导出时生成图片链接列。

## 11. 结构识别（Options/Variants）

- option 列判定：取值数 >1 且商品间有变化才可能是 option；全表单值 → 普通字段；多值但每商品仅一行 → 属性列（需要确认）。
- `options[].position` 仅 1-3 且不可重复；超过 3 个规格维度 → 需要确认（合并维度或拒绝）。
- `variants[].option1/2/3` 值必须存在于对应 position 的 `items` 中。
- 未覆盖的规格组合（items 笛卡尔积 - 已覆盖组合）→ 建议处理提示。
- 单规格行与多规格行并存（结构冲突）→ 必须修复。

## 12. 常规数据兜底

- **数值规范化**：价格/库存去除货币符号（$¥€）、千分位（1,234.56）、单位后缀（元/件/k）；`59,99` 类歧义值列为「需要确认」（默认按小数解析）。
- **枚举规范化**：重量单位（克/千克/公斤/磅/盎司 ↔ g/kg/lb/oz）、状态（上架/下架/active/inactive ↔ 1/2）。
- **SKU 兜底**：表格 SKU 缺失时由确认点 4 决定是否自动生成（默认「不生成、SKU 留空」）；生成项标注 `ai:autoSku`。
- **body_html 兜底**：为空时默认用标题生成极简 `<p>` 描述，标注 `ai:minimalBody`，用户可选择不生成（`rules.defaults.bodyHtml=none`）；meta/tags 默认不生成。
- **API 系统默认字段不传**：status 默认 1、inventory_police 默认 1、weight 默认 0、weight_unit 默认 g、handle 由 title 自动生成——这些字段省略，让 API 用系统默认，不补造数据。
- **库存缺失默认**：表格/指令未提供库存时，默认按 0（API 系统默认）处理并标注「建议处理」；确认点可显式指定其他默认值（如 9999），不静默虚构库存。
- **常规一致性校验**：划线价必须高于售价；成本价建议低于售价；库存为非负整数。
- **字段长度上限**：按创建 API 文档控制（spu≤60、title≤190【实测店铺上限，文档标 ≤200 保守取 190】、sub_title≤200、handle≤160、vendor≤100、meta_title≤250、meta_keywords≤200、规格名/规格值≤100、sku/barcode≤100、图片路径≤255、alt≤150、note≤255）；超长自动截断并标注「建议处理」，显式 SKU 超长 = 必须修复。

### 12.1 SKU 自动生成（确认点，默认不生成）

**通俗解释**：表格里 SKU 列是空的时，这个确认点决定「要不要替每个变体自动编一个 SKU」。

| 确认点里的说法 | 含义 | 生成示例 |
|------|------|------|
| 不生成（SKU 留空）（默认） | 一律不自动生成；若店铺要求 SKU，导入时相关商品会失败提示 | SKU 留空 |
| 生成：SPU-规格-序号 | 按「商品 SPU-规格值组合-序号」生成 | 82530105829535266-红色-M-001 |
| 生成：规格-序号 | 按「规格值组合-序号」生成 | 红色-M-001 |
| 生成：SPU-序号 | 按「商品 SPU-序号」生成 | 82530105829535266-001 |
| 自定义模板 | 你提供格式，占位符 `{SPU}`（商品 SPU）、`{option}`（规格值组合）、`{NUM}`（序号） | 你指定的格式 |

**技术细节（供维护）**：
- 模式内部名：`none`（默认，即「不生成」）/ `spu-option-num` / `option-num` / `spu-num` / `custom`。
- 规则：空段整体折叠（有 SPU 无 option → `{SPU}-{NUM}`；无 SPU → `{option}-{NUM}`；均无 → `{NUM}`），SKU 不以 `-` 开头；`NUM` 全局自增序号（保证导入内唯一，不查询系统已有商品）。
- 长度上限 90：超长丢弃 option，兜底 `{SPU}-{NUM}` 或 `{NUM}`。
- 仅补缺失 SKU 的新商品/新变体；用户显式 SKU 保留；生成项标注 `ai:autoSku`；`rules.json` 的 `defaults.sku` 为 `{enabled, mode, template?}`（旧布尔值兼容：true/false 均按不生成处理；如需生成请显式指定模式）。
- 执行器（import-file.js）**不再兜底填充 SKU**：确认「不生成」时 SKU 留空传 API（若店铺要求 SKU，相关商品失败并归档，可改选生成模式重导）；确认生成模式时由 apply-rules 生成并标注。

### 12.2 Meta/描述自动生成（确认点，默认开启，88.txt 数据补全）

- 逐字段独立：已有数据保留（`source=imported`），缺失才生成（`source=ai_generated`）。
- `body_html` 缺失：基于标题/分类/品牌/SKU/规格/属性/标签等**真实存在的数据**生成；信息不足生成简短保守描述；禁止虚构参数/材质/尺寸/认证/品牌/产地/库存/价格/交期等。
- `meta_title` = 标题 + 核心属性 + 品牌/用途（存在时）；`meta_description` = 标题 + 核心属性 + 用途 + 已知卖点；`meta_keywords` = 从标题/分类/属性/标签/描述提取，不堆砌。
- 由 `rules.json` 的 `defaults.autoMeta`/`defaults.autoBodyHtml` 控制（默认 true）；关闭时缺失字段省略不传。

### 12.3 分类自动匹配专辑（确认点，默认开启）

- Phase 1 只读调用 [collections/list.md](../collections/list.md) 拉取专辑列表；AI 映射阶段把「分类」列值写入 `collection_names`，由 `match-collections.js` 按「名称精确 → 包含 → 忽略大小写」匹配 → 填充 `collection_ids`。
- 匹配不到 → 不映射并列入报告（默认不创建专辑）；由 `rules.json` 的 `defaults.collectionMatch` 控制开关（默认 true）。

### 12.4 测试商品清理

- `import-file.js` 记录本次运行创建的全部 `product_id`（`temp/_created_products.json`）。
- 最终导入核验后运行 `cleanup-test-products.js`：删除「已创建但不属于最终清单」的 pilot/调试商品（删除走 `check-delete-permit.js` 确认流程），保证最终店铺与表格一致。

### 12.5 多语言表格兼容（中/英/日）

- `field-aliases.json` 提供中/英/日字段别名（价格/価格/Price、库存/在庫数/Stock、图片/画像/Image、SKU/品番/貨番、颜色/色/Color、尺码/サイズ/Size、描述/商品説明/Description、分类/カテゴリ/Collection 等）。
- 编码探测支持 UTF-8（含/无 BOM）、UTF-16 LE/BE、GB18030（GBK/GB2312）、Big5、Shift-JIS、EUC-JP、EUC-KR；评分制自动判别（控制符/替换符为主，中/日常用字与假名辅助）；无法确定时可用 `--encoding` 手工指定。

## 13. 脚本工具链

| 脚本 | 用法 | 职责 |
|------|------|------|
| [parse-file.js](../../scripts/product-file-import/parse-file.js) | `node scripts/product-file-import/parse-file.js <文件> [--encoding=...] [--format=...] [--sheet=N\|名称] [--max-rows=N] [--out=temp/_parsed.ndjson]` | 格式探测/编码解码/乱码修复/流式解析 → NDJSON |
| [summarize.js](../../scripts/product-file-import/summarize.js) | `node scripts/product-file-import/summarize.js temp/_parsed.ndjson [--sample=50] [--rate=0.01] [--out=temp/_summary.json]` | 统计摘要 + 分层抽样（AI 只读此文件） |
| [field-aliases.json](../../scripts/product-file-import/field-aliases.json) | — | 中/英/日别名 → WaiMaoYa 标准字段 + 数值/枚举规范化规则 |
| [match-collections.js](../../scripts/product-file-import/match-collections.js) | `node scripts/product-file-import/match-collections.js temp/_mapped.ndjson [--collections=...] [--out=...] [--report=...]` | 分类列自动匹配已存在专辑（只读 API）→ 填充 collection_ids；未匹配列入报告 |
| [split-products.js](../../scripts/product-file-import/split-products.js) | `node scripts/product-file-import/split-products.js temp/_parsed.ndjson --key=<关联字段>` | 商品切分：按关联字段聚合多行 + 空值继承 |
| [map-auto.js](../../scripts/product-file-import/map-auto.js) | `node scripts/product-file-import/map-auto.js temp/_grouped.ndjson [--out=...] [--questions=...]` | 自动候选映射（中/英/日表头 → WaiMaoYa），输出未识别列 questions |
| [schema-check.js](../../scripts/product-file-import/schema-check.js) | `node scripts/product-file-import/schema-check.js --mapped=... [--rules=...]` | 中间产物结构校验（mapped/rules schema），早期拦截结构错误 |
| [report.js](../../scripts/product-file-import/report.js) | `node scripts/product-file-import/report.js --summary=... --issues=... [--mapped=...] [--rules=...] [--out=temp/_report.md]` | 自动生成审查报告（统计 + 8 项确认点 + 映射样本 + 抽样声明 + 分批计划）并输出报告哈希 `temp/_report.md.sha256` |
| [make-confirm.js](../../scripts/product-file-import/make-confirm.js) | `node scripts/product-file-import/make-confirm.js temp/_report.md [--word=确认导入]` | **仅在用户对当前报告明确确认后调用**：生成确认文件 `temp/_confirm.json`（报告路径 + 报告哈希 + 确认词 + 时间戳），供 import-file.js 门禁校验 |
| [apply-rules.js](../../scripts/product-file-import/apply-rules.js) | `node scripts/product-file-import/apply-rules.js temp/_mapped.ndjson temp/_rules.json [--config=temp/_shop.json] [--out=temp/_enriched.ndjson] [--products=temp/_products.ndjson]` | 应用用户指令 + 规范化 + SKU 自动生成（{SPU}-{option}-{NUM}）+ Meta/描述自动生成（88.txt）→ enriched/products |
| [validate-data.js](../../scripts/product-file-import/validate-data.js) | `node scripts/product-file-import/validate-data.js temp/_enriched.ndjson [--config=temp/_shop.json] [--mapping=temp/_mapping.json] [--image-root=<dir>] [--report=temp/_report.json] [--issues=temp/_issues.ndjson]` | 全量机械校验（必填/数字/一致性/乱码/SKU/Handle/Options-Variants/3 维上限/未覆盖组合/图片）→ 分级报告（退出码 0/1/2） |
| [import-file.js](../../scripts/product-file-import/import-file.js) | `node scripts/product-file-import/import-file.js temp/_products.ndjson [--dry-run] [--validate] [--confirm-file=temp/_confirm.json] [--pilot=N] [--resume-failed] [--skip-mustfix=<issues.ndjson>] [--chunk-size=500] [--max=N] [--skip=N] [--use-network-images] [--img-concurrency=N] [--upload-concurrency=N] [--import-concurrency=N] [--rate-limit=N/s] [--image-root=<dir>] [--progress=temp/_progress.json]` | Phase 2 执行（⛔ 真实导入必须带 `--confirm-file`，缺失/无效/哈希不匹配 exit 4）：图片并发去重上传 → 创建 API（商品并发默认 5、上传全局并发默认 5、下载并发默认 10，可自定义；`--skip-mustfix` 跳过必须修复商品；分批/断点/熔断/限速/失败存档/失败重导）→ 记录创建商品（供测试清理与核对） |
| [cleanup-test-products.js](../../scripts/product-file-import/cleanup-test-products.js) | `node scripts/product-file-import/cleanup-test-products.js [--created=...] [--keep=...] [--extra-ids=10681,10682,10683] [--allow] [--dry-run]` | 删除测试/pilot 商品（走删除确认流程），保证最终店铺与表格一致 |
| [pipeline.js](../../scripts/product-file-import/pipeline.js) | `node scripts/product-file-import/pipeline.js <数据文件> --key=<关联字段> [--rules=...] [--outdir=...] [--import-dry-run]` | 一键编排：parse→summarize→split→map-auto→schema→apply→validate→report（AI 在映射/规则确认点介入） |
| [self-test.js](../../scripts/product-file-import/self-test.js) | `node scripts/product-file-import/self-test.js` | fixtures 全链路自动回归（解析/切分/映射/校验） |

**创建请求体构造要点（真实店铺实测，缺失会导致服务端 PHP 异常）**
- `product` 必带：`inventory_police`/`inventory_police_type`（默认 1）、`variant_need_image`（默认 2）、`status`/`handle`/`spu`/`vendor`（可空字符串）。
- `images[]` 带 `width`/`height`/`ratio`（如 800/800/1.00）。
- `variants[]` 价格/重量用**字符串**（如 `"25.99"`），`qty` 数字；`compare_at_price`/`cost_price` 仅当 >0 时传字符串。
- 顶层数组字段 `tags`/`videos`/`productattr_info`/`merge_images` 必须存在（空数组也可以），缺失会触发服务端 `yii\base\ErrorException`。
- dry-run/validate 模式不写进度文件，避免把预演误记为已导入。

**中间文件约定**（均在 `temp/` 下，打包排除）：

```
_parsed.ndjson  解析结果（meta 首行 + 数据行）
_summary.json   统计摘要 + 分层样本（AI 只读）
_mapped.ndjson  AI 字段映射后的商品记录
_rules.json     用户指令结构化规则
_enriched.ndjson / _products.ndjson  规则应用与规范化后的商品记录
_report.json / _issues.ndjson  校验报告与问题明细
_report.md / _report.md.sha256  审查报告（Phase 1 产物）与报告哈希
_confirm.json  用户确认文件（make-confirm.js 生成；导入门禁必需）
_progress.json  导入进度（按商品状态，断点续传）
_img_cache.json 图片去重缓存（MD5 → path）
failed/pfi-*/   失败商品存档（标题/错误/API 返回）
```

**Python 依赖**：编码解码与 XLS/XLSX/ODS 解析需要 Python3（xlsx 需 openpyxl，xls/ods 需 xlrd/odfpy）。通过 `PFI_PYTHON` 环境变量指定 Python 路径（缺省尝试 `PYTHON`/`python`/`python3`）。

## 14. 错误处理与失败重导

- 商品创建不自动重试：网络断开/超时不代表未创建。`processing`/`uncertain` 必须先按 SKU/handle 回读核对，补回 product_id 或确认未创建后才可继续；禁止删除进度直接重导。明确失败归档，已有成功记录保留。图片上传重试与商品创建分开处理。
- 并发安全：商品间并行（默认 5）互不影响——单个商品失败只归档该商品并继续；主图失败=该商品失败，非主图失败=警告继续（警告写入进度与失败档案）；图片上传在途去重 + 缓存复用，避免并发重复上传；限速共享全部 API 调用。
- 熔断：连续失败达到阈值（默认 5 个）自动暂停并提示，可修复后 `--resume-failed` 继续。
- 可选限速：`--rate-limit=N/s` 控制每秒创建请求数，防服务端限流。
- 失败重导：`--resume-failed` 仅处理失败项；已成功/已跳过不重复；已传图片不重传。
- 必须修复门禁：--skip-mustfix=<issues.ndjson> 在 Phase 2 执行时按校验报告跳过带「必须修复」问题的商品（铁律 9 落到执行器）。
- 试导模式：`--pilot=N` 先导 N 个验证真实 API 接受度（**试导商品是真实创建**，会留在店铺，默认关闭）。

## 15. 模板快速通道（Shopify / WaiMaoYa 标准 CSV）

检测到标准模板时走专用执行器（脚本保留）；检测失败降级到通用通道（§2）。模板通道同样执行二段式确认与图片校验。

### 15.1 Shopify 标准 CSV 快速通道

**识别**：`node scripts/product-csv-import/detect-shopify-csv.js <CSV>`
- 必要条件：`Handle` + `Title` 列；充分条件满足 3/5：`Variant Price` / `Image Src` / `Option1 Name` / `Option1 Value` / `Body (HTML)`。
- 排除规则：含 `order`+`lineitem` → 订单表；含 `customer`+`email`+`phone` → 客户表。

**列映射（Shopify → WaiMaoYa）**

| Shopify 列 | WaiMaoYa 字段 |
|------------|------------|
| Handle | product.handle（分组关键字段） |
| Title | product.title |
| Body (HTML) | product.body_html |
| Vendor | product.vendor |
| Option1/2/3 Name | options[].name（自动推断） |
| Option1/2/3 Value | variants[].option1/2/3 |
| Variant Price / Compare At Price | variants[].price / compare_at_price |
| Variant SKU | variants[].sku（缺失自动生成） |
| Variant Grams / Weight Unit | variants[].weight / weight_unit（默认 g） |
| Variant Barcode | variants[].barcode |
| Image Src / Image Position / Image Alt Text | images[].src（先上传）/ position / alt |
| Variant Image | variants[].image（取首图，须在 images 中） |
| Status | product.status（active→1，其余→2） |

**执行**：`node scripts/product-csv-import/import-shopify-csv.js <CSV> [--max=N] [--skip=N] [--dry-run] [--use-network-images] [--gen-tags=none|auto|force] [--tag-count=N] [--img-concurrency=N] [--img-retries=N] [--import-concurrency=N] [--skip-validation]`（需 `WAI_MAO_YA_SESSION` 会话）
- 分批：≥100 按 30/批（`--max/--skip/--progress-file`）；<100 一次导入；先 `--dry-run` 验证 JSON。
- 并发建议：图片 5/10/20/30（2核4G→16核32G），商品 2/5/10/20。
- 失败自动存档 `temp/failed/`（标题/Handle/请求体/响应/堆栈）；成功只记汇总。
- 交互：检测（异常先列出修复）→ 展示商品数/规格分布/选项（范围/图片处理/tag/并发）→ 用户确认后执行。

### 15.2 WaiMaoYa 标准 CSV 快速通道

**识别**：`node scripts/product-csv-import/detect-waimaoya-csv.js <CSV>`
- 2 行表头（英文第 1 行 + 中文第 2 行），数据从第 3 行；`Handle`（第 2 列）分组，含图片行 + 变体行。
- 列含：id/Handle/Spu/Title/Sub Title/Body（Html）/Collection/Meta Title/Keywords/Description/Status/Virtual Sales Count/Variant Type/Vendor/Sale Count/Inventory Police/Inventory Police Type/Remote Id/Image Src/Image Position/Image Alt Text/Variant Price/Compare At/Cost/SKU/Grams/Barcode/Qty/Image/Option1-3 Name/Value/Variant Weight/Weight Unit/Note/Tags。

**执行**：`node scripts/product-csv-import/import-waimaoya-csv.js <CSV> [--max=N] [--skip=N] [--dry-run] [--use-network-images] [--gen-tags=none|auto|force] [--tag-count=N] [--img-concurrency=N] [--img-retries=N] [--import-concurrency=N] [--allow-update]`（需 `WAI_MAO_YA_SESSION` 会话）
- **铁律 3 整合**：默认 `--create-only`——Product ID 一律丢弃、只创建（与统一工作流一致）；仅当用户明确要求更新时使用 `--allow-update`（先 info 取全量 → 修改 → update），并在确认点单独说明。
- 分批 / 并发 / 失败存档与 Shopify 通道一致（≥100 按 30/批）。

### 15.3 降级规则

- 检测判定为模板但校验失败（结构不标准）→ 降级到通用通道（§2 场景路由），不直接拒绝。
- 其余格式（含通用 CSV、Excel、JSON/XML/YAML/SQL/文本）一律走通用通道。

## 16. 非商品数据识别

- 含 `order`+`lineitem` → 订单表；含 `customer`+`email`+`phone` → 客户表；含 `blog`/`article` → 博客表。
- 判定为非商品数据 → 说明并停止，不猜测、不强行导入。
- 判定商品表的核心依据：存在商品标题列且存在图片列（标题或图片缺失比例高 → 提示用户确认是否商品表）。

## 17. 相关文档

| 文档 | 说明 |
|------|------|
| [product-create.md](./api/product-create.md) | 创建 API 全字段（images/variants/options 必填与约束） |
| [base-images/upload.md](../base-images/upload.md) | 图片上传（base64 一步法） |
| §3.1 本地文件夹上传场景 | 文件夹 + info.txt（原 workflow-batch-upload，已并入本工作流） |
| §15 模板快速通道 | Shopify / WaiMaoYa 标准 CSV 专用执行器（原 product-csv-import 文档，已并入本工作流） |
| [products.md](../products.md) | 商品模块总览 |

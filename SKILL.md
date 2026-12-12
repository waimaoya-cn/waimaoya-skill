---
name: waimaoya-site-manager-v6
metadata:
  version: "6.0.0"
description: >
  WaiMaoYa 独立站管理。会话绑定站点（URL + Token），配置持久化。
  商品/专辑/博客/图片/AI图片生成/系统配置/权限/物流/税费/订单。相关处理全链路覆盖。
  功能介绍走知识库检索（docs/waimaoya，无 API）；实际操作走 api-doc.js → api-call.js。
---

# WaiMaoYa 站群管家 v6

> **三层结构**：本文件=第一层（总入口 + 全局规则）；第二层=各功能入口 `index.md`（功能介绍 + 路由 + 功能级铁律摘要）；第三层=功能细节文件。细节一律**按需加载**，禁止通读 docs；执行复杂任务必须先读对应功能入口（rules #102/#103）。
> **双通道**：**功能介绍**（功能是什么 / 是否支持 B2C/B2B / 怎么进入后台 / 怎么操作）走 §3 docs/waimaoya 知识库检索——**无 API、不做具体功能调用**；**实际操作**（增删改查 / 装修 / 发布 / 配置修改）才走 §4 API 通道（api-doc.js → api-call.js）。两条通道互不混用。`metadata.version` 是发布包版本；文档中的旧 v6/v7 标记仅表示历史规则修订号，不代表 Skill 包版本。

## 0. 凭据消息约定（硬规则）

- **URL + Token = 切换站点（会话重置）**：收到 URL+Token 即视为切换到新站点；切换后**此前所有上下文全部清零**——包括被中断任务、历史任务、GEO/建站等任何进行中的工作流，一律不得延续。Token 必须通过 stdin、受限文件或 `WAI_MAO_YA_TOKEN` 传给 `save-config.js`，不得放进命令行参数；绑定后运行 `preflight-check.js` 并停止等待下一条指令。
- **只发 URL + Token（无任何业务指令）** = 仅绑定：安全写入凭据并执行 `preflight-check.js` 后**立即停止**，汇报绑定结果并等待下一条指令；禁止读取业务数据、禁止启动 GEO/建站/导入等任何工作流。
- 上一轮被中断的任务不构成触发条件；除非当前消息明确包含对应指令，否则不得延续执行。
- 技能识别：本技能绑定店铺后台地址（URL 带 `/apimanager666`）；服务端后台管理属于独立的 WaiMaoYa Admin Skill，两者不得混用，也不构成本 Skill 的安装依赖。仅凭凭据无法判断时先询问用户。

## 1. 前置检查（仅已授权店铺操作）

纯知识库问答、Skill 本地审查/开发、离线自检不需要店铺凭据，不运行线上预检。先按 §2 分流；实际店铺操作才执行：

```bash
node scripts/base/preflight-check.js
```

- `code: 200` → 继续；`400` → 读 `prompts/preflight.md` 补齐后重试，不执行其他操作。
- 配置：`<Token> | node scripts/base/save-config.js <URL> --token-stdin` / `node scripts/image-gen/config.js setkey --key-stdin` / `reload-init.js`。Token/API Key 禁止作为命令行位置参数。
- 会话隔离：URL/Token 按会话单独存储；会话 id 优先级 `WAI_MAO_YA_SESSION` → 宿主会话变量（含 `CODEX_THREAD_ID` / `AGENT_SESSION_ID` 等）→ `default`。无法注入稳定会话标识的宿主应显式设置 `WAI_MAO_YA_SESSION`；无标识时前置检查会告警。所有 Skill 自产临时文件默认写入操作系统临时目录的 `waimaoya-site-manager-v6/sessions/<会话id>/`；可用 `WAI_MAO_YA_TEMP_DIR` 指定 Skill 外部目录，禁止指向 Skill 内部。文档中的 `temp/...` 是运行时路径别名，不是在 Skill 内创建文件夹。用 `node scripts/base/runtime-path.js --json` 获取真实路径，禁止硬编码安装位置。

- 文档、API 示例和主题样例中的域名、邮箱、ID、品牌与布局仅是示例，不得用作当前店铺的默认业务值；必须读取当前绑定店铺事实。不得自动依赖其他 Skill 的目录或当前开发者电脑路径。

- **清洁交付约定**：普通说明统一称为 WaiMaoYa、站点系统或主题协议，不根据其他已安装技能的名称介绍当前平台。普通回答不直接粘贴服务端原始 JSON、附件域名、Bucket、搜索表名或自由文本错误；内部仍保留真实协议数据供后续调用，原始调试输出只用于明确请求的诊断。使用打包 Schema、主题样例或重新生成文档时，按需读取 [清洁交付与协议兼容](docs/clean-delivery.md)。

## 2. 意图分流（先判通道，再执行）

- **Skill 审查/修改**：读取工作流及实现，必要时按授权只读核查案例；不因出现 GEO/建站关键词启动线上生成、reset、enable 或 save。只改 skill 不授权修改业务数据。

```
用户需求
  ├─ 功能疑问：功能是什么 / 是否支持 B2C/B2B / 如何进入后台页面 / 如何操作
  │     → §3 功能介绍查询（docs/waimaoya 知识库，无 API、不做功能调用）
  └─ 实际操作：查询/新增/修改/删除数据、装修、发布、配置变更
        → §4 API 调用流程（api-doc.js → api-call.js）
```

- **边界**：docs/waimaoya 是 WaiMaoYa 系统说明书/知识库——只回答「功能是什么、支持什么店铺类型、如何进入页面、如何操作」，**不调用任何 API、不做具体功能调用**；知识库检索不到或需要实际执行时，才转入 §4。
- **禁止**用知识库介绍推断/拼造 API；API 一律以 api-doc.js / docs/api-index.md 为准（rules #1/#2）。

## 3. 功能介绍查询（无 API）

先用 `node scripts/proxy/waimaoya-doc-search.js --query=<关键词> --snippet` 检索索引，再按结果打开分篇；插件可用 `--entity=<identity>`，店铺类型可用 `--b2c/--b2b`。更多筛选、后台完整 URL 组装与知识库引用规则见 [知识库入口](docs/waimaoya.md)。只归纳说明，不把知识库示例当成 API。

## 4. API 调用流程（统一入口，按需加载；仅实际操作）

```bash
node scripts/proxy/api-doc.js --capabilities      # 功能总览（未知功能先查）
node scripts/proxy/api-doc.js --intent=<意图>      # 意图 → 模块/API/工作流
node scripts/proxy/api-doc.js --search=<关键词>     # 模糊搜索
node scripts/proxy/api-doc.js --module=<模块>      # 模块 API 列表
node scripts/proxy/api-doc.js --api=<模块>/<id>    # 指定 API 参数
node scripts/proxy/api-call.js <METHOD> <PATH> [--query q.json] [--data body.json]
node scripts/base/selfcheck.js                    # 全链路自检
```

> 传参方式（效率优先，按顺序）：① GET 简单 ASCII 参数拼 URL；② POST 小 body（纯 ASCII）用 stdin 管道；③ POST 含中文/长 body → `--data` UTF-8 文件（apply_patch 或 node 写文件，**禁止 PowerShell 管道传中文**，rules #44）。
> 行为约束：先 `--capabilities/--intent/--module` 定位，再读对应文档；禁止一次性通读 `docs/api-index.md` 或模块文档。
> 安全门禁：参数校验默认开启。所有 schema 标记 `danger`/`need_permit` 的 API，以及删除、发布、清空、重置等高风险 API，均由 `api-client.js` 统一拦截（业务脚本不能绕过）。必须向用户展示 `NEED_CONFIRM` 摘要，明确确认后运行 `confirm-operation.js --challenge=<文件>`，再以完全相同的请求加 `--confirm-file=<文件>` 执行。challenge 绑定会话、店铺绑定版本、API 与请求体，10 分钟过期、进程互斥、成功后一次性消费；明确业务拒绝才释放，网络超时/中断等结果未知时锁为 uncertain，先回读核对实际结果，不自动重放或仅凭超时重新确认。

## AI 生图 Provider 选择规则

AI 生图必须按以下顺序判断：

1. 先判断当前执行模型是否具备原生图片生成能力（可直接输出图片或调用宿主图片工具）。若支持，直接使用模型自身能力，不要求配置 image-ai-config.json 或外部 AI API Key。
2. 若当前模型不具备原生生图能力，再使用用户配置的外部 Provider（如 yunwu、duomiapi、豆包）及对应 API Key。
3. 外部 Provider 之间彼此平等，只使用用户当前选择的 Provider，不自动切换或回退。
4. Node CLI 仅在宿主**显式声明**原生生图能力时输出结构化委托任务；不得仅凭 Agent 名称、会话变量或运行环境猜测能力。

宿主可通过 `WAI_MAO_YA_HOST_CAPABILITIES` / `AGENT_MODEL_CAPABILITIES`（JSON），或 `WAI_MAO_YA_NATIVE_IMAGE_SUPPORTED` 注入能力。执行前运行 `node scripts/base/host-capabilities.js` 查看最终判定；Codex、Claude、Cursor 或其他 Agent 一律遵循同一契约。

## 模版装修：原生视觉与真实 Chrome 硬门禁

装修前必读 [真实浏览器验收入口](docs/theme/responsive-qa.md) 与 [渲染预览门禁](docs/theme/page-cache-gate.md)。Codex 中直接使用原生图片理解和 Image Generation；已有图片编辑前先实际看图，不用外部视觉/生图替代。其他宿主按实际能力契约执行，不猜测插件名、不自动安装或修改全局权限。

实测页面自动化与真实交互 Chrome；配置 enabled、API/DOM 回读和无头截图不能代替真实浏览器验收。每页每次导航、刷新或视口重测都由 `preview-url.js` 生成新凭证＋随机 key，并核对实际 active/key；不通过关闭缓存兜底。必须完成 PC/平板/手机的视觉、控制台及关键交互检查；问题修复后回到原页面复验。能力缺失保持未验收，预览通过不代表已发布。完整证据按 [交付验收](docs/workflows/site-builder/acceptance.md) 收口。

## 6. 全局铁律（完整版见 docs/rules.md；主题规则见 docs/theme/rules.md）

1. 严禁自构 API 路径或猜测端点；每个 API 必须在 api-doc.js / docs/api-index.md 可查到。
2. 必须用 api-doc.js 或文档查参数，严禁凭记忆编造。
3. 标注「待编写」的模块不可调用。
4. **临时文件与运行产物只进运行时 temp**；默认映射到 `<OS-temp>/waimaoya-site-manager-v6/sessions/<会话id>/`，`WAI_MAO_YA_TEMP_DIR` 可指定其他外部目录。站点采集位于会话目录的 `geo-workflow/research/<站点>/`。禁止在 Skill 根目录或 `scripts/**/temp` 创建运行产物；禁止依赖当前工作目录。用 `temp-manager.js status` 查看、`temp-manager.js clean --older-than-days=N` 预览清理。发布必须运行 `npm run check`、`npm run release-check` 和 `npm run build`；白名单构建器排除 `temp/`、`memory/`、`node_modules/`、备份、调试和测试产物。
5. 全局业务码（10000014 插件无权限 / 10000025 店铺类型不支持）→ 立即停止并反馈，不重试、不换路径。
6. 找不到对应 API/工作流 → 直接回复「当前 skill 不支持该功能」，严禁拼近似方案或自创流程。
7. 所有任务按功能模块路由；执行复杂任务必须按对应 workflow（入口见 docs/workflows/index.md）。
8. **禁止自行切换店铺绑定** — 除非用户**手动输入新的店铺 URL + Token** 并明确要求，否则禁止调用 `save-config.js` 切换店铺（当前店铺不支持该功能时，向用户说明并等待用户提供目标店铺凭据）。
9. **数据翻译只允许当前宿主 Agent 的 AI 模型完成（硬门禁）** — 商品数据在 Codex 中默认由当前 Codex AI 模型直接翻译；其他宿主默认使用其当前 AI 模型，用户明确指定另一个可用 AI 模型时才切换。禁止 Google/DeepL/百度/阿里云等第三方翻译服务、库或网站；禁止调用 WaiMaoYa 系统自身翻译（任何写请求中的 `translate_type` 只能为 `3`）；禁止静态词典、规则替换、复制原文或用源文回填缺失字段。WaiMaoYa 的 get/save 翻译数据 API 只允许读取原文/已有译文和保存 AI 已生成结果，不属于翻译引擎。商品翻译保存还必须通过中央 `product-translation-policy.js` 与 `ai-translation-gate.js`，产物带 `_translation_provenance.engine="host_ai_model"`。完整协议见 `docs/language.md`。
10. **任何 `llms.txt` 生成/更新都执行统一硬门禁** — 先读取线上现有全文并默认保留；必须包含 `docs/llms.md` 规定的 product/collection/page/blog-collection/blog-article 共 10 组 identifier + `GEO` + `/capi/geo/*` 记录。当前宿主 Agent 的 AI 模型结合商城数据做宽松核验：不确定或仅措辞不佳的内容保留，只有被商城事实直接否定或与网站完全无关的内容才可删除，且逐行记录理由与证据；结构检查和 AI 核验未通过时禁止提交。
11. **AI 图片不得在商城前台标注为 AI 生成（硬门禁）** — 禁止在标题、正文、图注、`alt`、`title`、`aria-label`、Meta、JSON-LD、模板字段或图片内水印中出现 `AI-generated image`、`AI 生成插图` 等来源说明；非装饰图的 `alt` 仍须客观描述画面主体/功能，不能清空绕过。模型、prompt、参考图、hash 和回执只保存在 Skill 外部 temp 的内部证据中。无标签不等于可冒充实拍：工厂/车间/证书/检测/客户案例等信任证据只能使用已核验真实材料，AI 图不得进入证据模块。公共写入和最终 DOM 必须通过 `scripts/theme/public-image-copy-policy.js`；完整协议见 `docs/theme/public-ai-image-copy.md`。


12. **创建自定义页面或商品描述默认直接 HTML**：`body_html` 默认由 AI 生成 HTML，`description_json_status=2`；只有用户明确指定描述部分使用模版装修，才按内容模式证据进入 DIY 工作流，不能因为正在建站或主题装修就自动套用。

## 7. 调度与路由（双通道）

```
功能疑问（无 API）：用户意图 → waimaoya-doc-search.js（索引/片段）→ 分篇 → AI 归纳返回
实际操作：用户意图 → api-doc.js --intent → 模块文档（按需） → api-doc.js --api → api-call.js --validate
```

- 知识库检索：`docs/waimaoya.md` 门户 + `scripts/proxy/waimaoya-doc-search.js`（详见 §3）
- 业务工作流路由 + 确认门禁：`docs/workflows/index.md`
- 智能建站入口（第二层）：`docs/workflows/site-builder/index.md`；按 `architecture.md` / `orchestration.md` 的范围、依赖与唯一任务状态续跑，不默认清空或重建；自定义页面按 `custom-pages.md` 从 B2C/B2B、实际交易方式、商品与买家问题规划，GMC 资料、首页预算、主题一致的多种布局和内链分别核验，商品配图必须以商品原图作 AI 参考生成。
- 主题装修：`docs/theme.md` → `docs/theme/workflow.md`；可独立执行，也由智能建站调用同一管线。两种入口共用店铺默认语言、真实商品参考生图、最终图片 WebP/保真压缩、AI 图片前台来源文案禁令、动态导航与卡片承载、PC/平板/手机验收；独立装修不要求建站任务文件，续跑沿用已核实 theme_id。AI 图片前台文案与证据边界见 `docs/theme/public-ai-image-copy.md`；二次开发见 `docs/theme/dev.md`。
- API 索引：docs/api-index.md / capabilities.json / api-intent.json / schemas/*.json；知识库索引：docs/waimaoya/_index.json
- 店铺类型：`shop_type` 10=B2C（new_default_theme）、20=B2B（new_default_theme_b2b）；创建/装修模版前必须判断。

## 8. 专项入口与发布维护

- 商品文件导入：[二段式导入](docs/products/workflow-product-file-import.md)，先报告、用户确认，再使用哈希绑定的确认文件执行。
- GEO：[入口](docs/workflows/geo/index.md) → [规则](docs/workflows/geo/rules.md) / [确认](docs/workflows/geo/confirm.md)；保存后必须完成 [公开知识视图验收](docs/workflows/geo/public-view-audit.md)，收尾统一更新 llms.txt。商品优化可按 [独立优化流程](docs/workflows/geo/optimize-workflow.md) 执行。
- 操作员：[权限管理](docs/permission.md)。编辑前回读并保留未要求修改的权限，不把 permission_type=1 描述为主账号或跨店账户。
- 全局规则：[docs/rules.md](docs/rules.md)；运行与跨平台依赖：[INSTALL.md](INSTALL.md)；版本升级与发布检查：[发布维护](docs/release-maintenance.md)。

修改已安装主 Skill，不创建项目开发副本；离线测试夹具、报告与打包验收解压产物放 Skill 外。发布前执行 `npm run check`、`npm test`、`npm run release-check`；构建采用白名单，不把运行目录直接压缩。只有用户要求交付压缩包时才输出正式 ZIP。历史文档 v6/v7 是规则修订号，不等于发布版本。

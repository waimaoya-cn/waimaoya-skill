# WaiMaoYa Skill 铁律（完整版）

> 规则权威文件。`SKILL.md` 只保留摘要，发生冲突时以本文件 + `docs/theme/rules.md`（主题装修/开发专项）为准。

## 铁律 1-11（全局通用，违者自动终止当前操作）

1. **严禁自构 API 路径或猜测端点。** 每个 API 必须在 `docs/api-index.md` / `api-doc.js` 中有对应文件/条目。
2. **必须用 `api-doc.js` 或直接读文档查询参数。** 严禁凭记忆编造 API 参数。
3. **标注「待编写」的模块不可调用。**
4. **临时文件与运行产物只进 Skill 外的运行时 temp，并按会话隔离。** 代码使用 `runtime-context.js`，默认实际位置为 `<OS-temp>/<package-name>/sessions/<会话id>/<工作流>/`（可由 `WAI_MAO_YA_TEMP_DIR` 指定其他外部目录）；CLI 中的 `temp/...` 自动映射到当前会话。禁止在 Skill 根目录或 `scripts/**/temp` 创建运行产物，也不得把 `process.cwd()` 作为默认输出根。
5. **发布包只能由白名单构建器生成。** 依次运行 `npm run check`、`npm run release-check`、`npm run build`；构建器递归排除 `memory/`、`temp/`、`node_modules/`、嵌套 `SKILL.md`、备份、debug 和测试产物。禁止直接压缩正在运行的 Skill 安装目录。
   打包方式：
   ```bash
   node scripts/base/build-package.js --out=<目标zip>
   ```
6. **全局业务码，立即停止并反馈（非错误，任何 API 都遵循）：**
   - `code 10000014`（message 含 `addons not permit`）：当前店铺**没有该插件的使用权限** → 告知客户"您的店铺没有该插件权限，请联系 WaiMaoYa 官方购买/开通对应插件后再操作"。**立即停止当前操作，不重试、不换路径、不继续后续步骤。**
   - `code 10000025`（message 含 `not support this api`）：**店铺类型不支持此 API**（如 B2C 店铺调用 B2B 独有功能，或反之）→ 告知客户"当前店铺类型不支持此功能（该功能为 B2B/B2C 店铺专属）"。同样立即停止。
7. **找不到对应 API/工作流 → 直接回复"当前 skill 不支持该功能，无法完成"，并简要说明原因。**
   禁止：过度解读需求、用不相关的 API 拼近似方案、自行发明流程、猜测端点或参数。宁可直接说"做不了"，也不开展无关操作。不确定是否有对应能力时，先 `api-doc.js --search=<关键词>` 查证，查不到就告知用户。

8. **禁止自行切换店铺绑定。** 当前会话绑定哪家店铺就是哪家店铺——**禁止 AI 自行调用 `save-config.js` 或修改会话绑定来切换店铺**（包括：因功能仅 B2C/B2B 支持而"顺手"切到另一家店）。只有用户**手动提供新店铺的 URL + Token** 并明确要求切换时，才允许执行切换。当前店铺无法完成需求时 → 告知用户"该功能需要在另一家店铺执行，请提供该店铺的 URL 和 Token"，然后等待用户提供。

9. **数据翻译必须由当前宿主 Agent 的 AI 模型直接完成。** 这是跨 Agent 的硬门禁：
   - **商品数据翻译默认模型**：在 Codex 中默认由当前 Codex AI 模型直接翻译；在其他 Agent 中默认由该宿主当前 AI 模型直接翻译。只有用户明确指定另一个当前可用的 AI 模型时才可切换，并在 `_translation_provenance.model` 记录实际模型。WaiMaoYa 系统翻译和 Google/DeepL 等翻译服务不属于可选模型，即使流程自动化也不得作为默认或回退。
   - 禁止使用 Google Translate、DeepL、百度翻译、腾讯翻译、阿里云翻译、Azure/AWS Translator 等第三方翻译 API、SDK、包、网页或浏览器插件。
   - 禁止使用 WaiMaoYa 系统自身的自动翻译能力；所有带 `translate_type` 的写请求只能传 `3`（不翻译），传 `1`/`2` 会被 `param-validator.js` 阻断。
   - 禁止静态词典、字符串替换或其他伪装成 AI 翻译的本地自动化；`scripts/language/auto-translate.js` 永久停用。
   - 禁止把原文复制到目标语言，也禁止翻译缺失时回退源字段。品牌名、SKU、URL 等确需保持原样时，必须在产物 `_translation_invariants` 中逐字段写明理由。
   - 翻译产物必须带 `_translation_provenance`，其中 `engine` 固定为 `host_ai_model`，并记录实际 `model`、`generated_at`、`target_languages`；保存脚本必须先通过 `scripts/language/ai-translation-gate.js`。
   - WaiMaoYa 的 get/save 翻译数据 API 仅是“读取原文/已有译文、保存宿主 AI 结果”的存储接口，允许使用；它们不是翻译引擎。商品翻译保存端点由 `product-translation-policy.js` 统一门禁：缺少合规宿主 AI 来源证明时直接阻断，证明只留本地审计、不发送给后端。
   - 本条针对商品、专辑、页面、博客、菜单、主题文案、邮件/通知等文本与结构化数据翻译；图片内文字翻译不得以任何方式绕过本条，若现有图片翻译插件依赖第三方翻译则本 Skill 不执行该翻译。

10. **所有 `llms.txt` 路径共用一个更新与核验协议。** 智能建站、单独 GEO、full/incremental/repair 及其他方式都必须先读取线上现有全文，默认保留用户内容，并强制包含 `docs/llms.md` 的 10 组 identifier + `GEO` + `/capi/geo/*` 记录。语义核验由当前宿主 Agent 的 AI 模型完成，但采用宽松删除标准：仅当内容被商城数据直接否定（`materially_false`）或与网站完全无关（`wholly_unrelated`）时才可删除；不确定、营销表达、用户观点、格式偏好或暂时无法验证不能成为删除理由。每条删除必须记录原文、理由和事实证据，随后通过 `llms-content-policy.js` 硬门禁，未通过禁止提交。

11. **AI 图片的生成来源不得成为商城前台文案。** 标题、正文、图注、图片 `alt`/`title`/`aria-label`、Meta、JSON-LD、模板字段和图片像素内均不得出现“AI-generated / AI 生成图片”等来源标签；非装饰图仍须保留客观、可访问的主体说明。生成模型、prompt、参考图和 hash 只进 Skill 外部 temp 的内部证据。工厂、证书、检测、客户案例等事实证据必须使用已核验真实材料，禁止以“去掉 AI 标签”掩盖虚构来源。公共内容写入及最终 DOM 由 `scripts/theme/public-image-copy-policy.js` 阻断，完整边界见 `docs/theme/public-ai-image-copy.md`。

12. **自定义页面与商品创建时，`body_html` 默认必须直接使用 HTML。** 除非用户明确指定“自定义页面内容部分使用模板装修”或“商品描述内容部分使用模板装修”，否则创建接口必须使用 `description_json_status=2`，直接生成并提交语义化、可响应的 `body_html`；不得因页面重要、智能建站、示例模板、Agent 习惯或自动模式而擅自切到 `description_json_status=1`。用户明确指定模板装修后，先用 `scripts/base/content-mode-choice.js record --entity=page|product --instruction-file=<用户原始指令文件>` 记录当前会话证据，再进入对应 DIY 工作流和原有两段式确认。`api-client.js` 对页面创建、普通商品创建及多语言商品创建统一执行机械门禁；无证据的模板 payload 自动终止。更新已有对象时保留其现有模式，除非用户明确要求改变内容模式。

## 铁律零：模版装修强制两段式提交（最高优先级，任何情况不可跳过）

> 这是本 Skill 最重要的一条规则。任何 Agent 在任何对话上下文、任何历史记录、任何与用户的默契下，收到模版装修请求后，都不可跳过两段式提交。
> 上下文惯性是最大的敌人。无论前面在做什么（调试、测试、聊天），收到装修/生图/批量操作等指令时，必须停住。

**Agent 收到模版装修请求后，必须逐条检查以下自检清单（不可跳过）：**

1. 🔴 我是否已经输出了完整的两段式确认模板（从 `prompts/theme-confirm.md` 或 `prompts/theme-confirm-theme-center.md` 加载）？
2. 🔴 用户是否已经明确说了「确认」「继续」「执行」「Go」「Yes」？
   - ⚠️ 「执行完了？」和「我都告诉你了」都不是确认，必须继续等待明确授权。
   - 🔴 **只有亲口说「确认」才算确认，隐含性表态不算。**
3. 🔴 确认模板是否展示了完整的 7 项确认表（模板 / 装修模式 / 品牌名 / 配色 / 多语言 / 专辑 / 本地图片）？
4. 🔴 标准模式下是否展示了 Top 5 示例模版 + 三种装修模式？
5. 🔴 是否生成了 Token 门禁（`theme-new.js` 第一步）？

**如果以上任何一条没做到 → 立即停止任何 API 调用，先完成确认流程。**

**执行规则（违者自动终止当前操作）：**

1. 🔴 **禁止跳过确认直接调用任何装修 API。** 哪怕只调了一个 `shop-add-theme`，也是违规。
2. 🔴 **禁止在确认模板之前执行任何前置操作。** 前置检查（preflight-check）可以在确认后执行，确认前不能调用任何 API。
3. 🔴 **禁止因用户催促就跳过确认直接执行。** 用户催 → 输出确认模板，明确告诉用户「请确认后我立即执行」。
4. 🔴 **禁止因用户说「我都告诉你了」或其他隐含性表态就默认已确认。** 用户必须亲口说「确认」才算。

**模式选择（必须区分两种模式）：**

| 模式 | 触发条件 | 使用提示文件 | 确认内容 | 示例模版 Top 5 | 装修模式选择 |
|------|---------|------------|---------|:------------:|:----------:|
| **标准模式（非模板库）** | 用户未提交模板库模版 id | `prompts/theme-confirm.md` | 产品画像 + Top 5 示例模版 + 装修模式 + 品牌+配色+多语言+本地图片 | 🔴 **必须列举**（至少 5 个） | 🔴 **必须选择**（宽松/默认/严格） |
| **模板库模式** | 用户提交了模板库（模板中心）的模版 id | `prompts/theme-confirm-theme-center.md` | 产品画像 + 模板库 ID + 品牌+配色+多语言+本地图片 | 🔴 **跳过**（模板库模版已是成品） | 🔴 **跳过**（模板库模式无三种之分） |

- 用户未提交模板库模版 id → 走标准模式；提交了模板库模版 id → 走模板库模式。两种模式的提示信息、确认项、后续执行流程都不同，**严禁互相混用**。
- `theme-new.js` 已内置模式判断：`--center-theme=<id>` 自动使用 `theme-confirm-theme-center.md`；无 `--center-theme` 时使用 `theme-confirm.md`。

**代码级强约束（Token 门禁）：**

- 第一步（无 `--confirm`）：生成一次性 token 写入当前会话的 `temp/sessions/<sid>/theme/_confirm_token.json`（10 分钟有效），输出确认模板。
- 第二步：必须带 `--confirm --token=<token>` 且 `--brand` 必填；无 token、token 不匹配或过期 → 直接拒绝（exit 2）。
- 即使 Agent 直接传 `--confirm` 但没有正确 token，JS 层面也会 exit 2 拒绝执行。

> 完整装修流程见 [`docs/theme.md`](./theme.md)。

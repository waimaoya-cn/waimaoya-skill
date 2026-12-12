# 主题工具速查（Tools）

> 执行模版任务时按场景选择工具；参数以 `node <script> --help` 或脚本头注释为准。

## 一站式入口

| 工具 | 用途 | 关键参数 |
|------|------|---------|
| `scripts/theme/theme-new.js` | 装修全流程一站式（创建→应用→填文→生图→翻译→验证） | `--product=` 必填；`--template=`；`--center-theme=`；`--local-images=`；`--confirm --token=` 两段式 |

## 装修/数据工具

| 工具 | 用途 | 关键参数 |
|------|------|---------|
| `scripts/theme/decorate-images.js` | 一键图片装饰 + 数据选择器自动填充 | `<theme_id>`；`--confirm`；`--product=` 必填；`--images-only`（模板库）；`--local-images=`；`--identity=` |
| `scripts/theme/fill-data-selects.js` | 手动流程补填空数据选择器（专辑/商品） | `<theme_id>`；`--collection-id=<id>`（显式指定专辑）；`--dry-run` 只扫描 |
| `scripts/theme/fill-text.js` | 按 section 类型填充文案（universalSweep 兑底） | `fillProductText(home, info)`（模块调用） |
| `scripts/theme/set-text.js` | HTML 保护的文本替换 | `dt()` 直接替换 / `st()` 结构保留 / `auto()` 自动决策 |
| `scripts/theme/translate-text.js` | 收集/应用多语言翻译 | `<theme_id>`；`--mode=smart|force`；`--apply` |
| `scripts/theme/verify-theme.js` | 装修验证（默认文案=全样本动态 refs、模板默认图、空数据选择器、空图片，覆盖 section+block）+ 自动修复文案 | `<theme_id>`；`--fix --product=`；`--strict`；`--identity=`；`--template=`（指定后按单模板精确对比） |
| `scripts/theme/theme-spacing-check.js` | **装修卡片间距硬门禁（v6.109）**（任意相邻视觉卡衔接 pb+pt ≤120px，过大=空洞；不同背景衔接两侧各 ≥40px、衔接 ≥80px；custom-code/custom_css 不参与） | `<theme_id>`；verify 阶段必跑，不通过 exit 1 |
| `scripts/theme/theme-plugins.js` | **装修后插件检查 + 配色同步**：fixedcart/gcookie/prodviewed/barrage 存在与开关检查，开启的同步为主题色（prodviewed 新架构跟随主题不单独配） | `<theme_id>`；`--check` 只检查 / `--sync` 检查+同步 |
| `scripts/theme/ree-analyze.js` | **网站复刻分析器**：抓取 DOM + 分类评分（加权百分比/hybrid）+ 设计系统提取 + 组件切片 + 图片清单 | `<url>` [--out=<file>]；入口 `workflow-ree.md` |
| `scripts/theme/ree-blueprint-check.js` | **蓝图校验器**：type/purpose/source/content_map/status 硬门禁 | `<blueprint.json>` [--require-approved] |
| `scripts/theme/ree-generate.js` | **蓝图驱动生成器**：approved 门禁 + schema 默认值生成 + 图片下载上传 + 保存 | `<theme_id> <blueprint.json>` [--analysis=] [--identity=] |
| `scripts/theme/ree-qa.js` | **复刻 QA**：DOM 结构对比 + Lighthouse（--lighthouse）+ 三端截图 | `<theme_id>` [--source-url=] [--shots=] [--lighthouse] |
| `scripts/theme/theme-inspect.js` | 模版文件结构摘要（低 token，不读全文） | `<theme_id> <dir> <file>` 或 `--file=<path>` |
| `scripts/theme/theme-edit.js` | 定点修改 JSON 字段（小指令） | `<theme_id> <dir>/<file> --set <path>=<value>`；`--snapshot --validate --save` |
| `scripts/theme/image-sizes.js` | 按 identity 查询推荐图片尺寸 | `getRecommendedSize(identity, section, block, field)` |
| `scripts/theme/block-image-fields.js` | 按 identity 查询图片字段映射 | `getBlockImageFields(identity)` / `getSectionImageFields(identity)` |
| `scripts/theme/scan-local-images.js` | 扫描本地图片文件夹（尺寸/格式） | `<folder>` → JSON |
| `scripts/theme/detect-image-ratio.js` | 探测网络图片宽高比 | `<url>` |
| `scripts/theme/describe-local-images.js` | 宿主 AI 图片理解任务清单 + 哈希绑定结果校验 | `<folder>` → 待处理清单（exit 3）；`--results=<file>` → 描述（exit 0） |
| `scripts/theme/check-product-images.js` | **检查专辑商品主图**（URL 404/无图 + `--vision` 宿主 AI 错图抽查） | `<collection_id>` [--vision] |
| `scripts/base/file-cache.js` | **模版文件分层缓存**（L1 schemas / L2 file-tree / L3 进程内 / L4 API；getFresh 自动去重 + save 自动失效） | 模块调用：getFresh / invalidate / fetchDevelopTree / getSchema / canUseSchema |
| `scripts/theme/check-schemas-vs-api.js` | **校验打包 schemas 可信性**（develop_tree 判断哪些 section 被二次开发需走 API） | `<theme_id>` → 可信/需 API/无 schemas 三类清单 |

## 装修后真实浏览器验收

统一入口：`node scripts/theme/qa-rendered-visual.js <theme_id>`。PC/平板/手机分别加载并保存截图、DOM 与交互证据；1440/768/390 是默认测试宽度，不是只允许这三种设备。修复范围和终止条件以 `workflow.md`、`visual-quality.md` 和建站 `../workflows/site-builder/acceptance.md` 为准。

- 宿主有浏览器时可按同等验收项使用宿主工具；Node 适配器通过 `platform-tools.js` 查找 Chrome/Chromium/Edge，需要全局 WebSocket。探测命令：`node scripts/base/env-check.js`。
- 截图由当前宿主 AI 实际看图评审；脚本若使用视觉命令适配器，必须显式提供 `WAI_MAO_YA_VISION_COMMAND` / `WAI_MAO_YA_VISION_ARGS`，不搜索其他 Skill。适配器不可用时保留“未验收”，不能把 DOM 检查冒充视觉通过。
- `describe-local-images.js <folder>` 输出宿主待处理清单（exit 3），AI 看图后回填 `{version:1,engine:"host_ai_model",model:"实际模型",jobs:[{path,sha256,description}]}`，再用 `--results=<file>` 校验（exit 0）；输出按完整路径索引，避免同名图片串用。
- 三端检查导航/汉堡菜单/子菜单、点击区、换行与溢出、文字字号间距、对比度、图片加载、联系方式和内容完整性；截图必须等实际资源和动画稳定。
- 浏览器运行使用独立临时 profile，只关闭本次脚本创建的 PID、只清理自身目录。不得按进程名批量结束浏览器，也不得扫描清理其他会话的 profile。
- 不默认关闭证书验证或浏览器沙箱；测试发现 TLS/启动问题应报告实际原因。
- Windows 5.1 的重定向可能产生 UTF-16；复杂代码/中文数据用 UTF-8 文件承载，临时脚本写在 `runtime-path.js --json` 返回的 Skill 外部目录。禁止直接在根目录写 `temp_xxx.js`。

## 二次开发工具

| 工具 | 用途 | 关键参数 |
|------|------|---------|
| `scripts/theme/validate-file.js` | 本地校验 JSON/Liquid（保存前必做） | `--file=<path>`；自动按扩展名检查 |
| `scripts/theme/theme-snapshot.js` | 修改前备份 + 失败回滚 | `<theme_id>`；`--all` / `--dir=`+`--file=`；`--list`；`--restore <dir>/<file>`；`--restore-all` |
| `scripts/theme/block-settings-schema.js` | Block settings 字段权威映射 | `getBlockSettingsSchema(...)`（模块调用） |
| `scripts/theme/block-settings-defaults.js` | Block settings 默认值 | 模块调用 |
| `scripts/theme/extract-theme-schemas.js` | **🔧 仅 skill 维护者使用（需本地模版源码）**：从 section.liquid 提取完整 schema 总结（单一权威源） | 生成 `docs/theme/schemas/{identity}/*.json` + `_sections.json`；参数 `--identity=<new_default_theme|new_default_theme_b2b>`，依赖 `WAI_MAO_YA_THEME_SECTIONS` 指向本地 `addons/*/sections`。**运行时/其他用户无需运行**（schemas 已随 skill 打包） |
| `scripts/theme/block-image-fields.js` | **Block/Section 图片字段映射（从 schemas 动态加载）** | 无需手动维护；schema 更新后自动反映 |
| `scripts/theme/image-sizes.js` | **图片推荐尺寸（从 schemas 动态加载）** | 同上 |
| `scripts/theme/block-settings-schema.js` | **字段类型映射（从 schemas 动态加载）** | 同上 |
| `scripts/theme/extract-image-sizes.js` | 🔧 仅维护用（需本地源码）：从 section.liquid 提取图片尺寸（调试用） | 打印或 `--out` 指定输出 |

## 安全护栏（铁律 G）

```bash
# 修改前快照（必做）
node scripts/theme/theme-snapshot.js <theme_id> --dir=templates --file=home.json
node scripts/theme/theme-snapshot.js <theme_id> --all

# 保存前本地校验
node scripts/theme/validate-file.js --file=temp/theme_work/home.json
node scripts/theme/validate-file.js --file=temp/theme_work/sections/xxx.liquid

# 失败回滚
node scripts/theme/theme-snapshot.js <theme_id> --restore templates/home.json
node scripts/theme/theme-snapshot.js <theme_id> --restore-all
```

## 通用 API 调用

```bash
node scripts/proxy/api-call.js GET "/api/skill/theme-liquid/get-file-tree?theme_id=<id>"
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content --data body.json
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/save-file-content --data body.json
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/delete-file --data body.json   # ⚠️ 二次确认
```

> 📚 Section 格式参考（各装修卡片的 JSON 值格式示例）：`docs/theme/code-examples/section-format-reference.md`。
> 🧪 行业装修配方（推荐模版/配色/文案/图片）：`docs/theme/recipes.md`。

## 确认计划（二段式实体状态）

```bash
node scripts/theme/theme-plan.js init <theme_id> --product="..." [--mode=...] [--template=...] [--translate=...] [--local-images=...] [--colors=...]
node scripts/theme/theme-plan.js set confirmed=true      # 用户确认后
node scripts/theme/theme-plan.js set colors=xxx template=xxx   # 增量修改
node scripts/theme/theme-plan.js get                     # 中断恢复/读取计划
```

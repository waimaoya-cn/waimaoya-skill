# 智能建站实战经验与教训（Lessons Learned）
> 从真实建站任务（2026-08，户外帐篷站示例）沉淀的问题与修复经验。
> **目标**：快速高质量完成智能建站全流程；动手前先读本节对应阶段，避免重复踩坑；与 `rules.md` / 各流程文档配合使用。
> 🔍 **现象→答案速查**：`docs/theme/common-issues.md`（装修问题库）；铁律：`rules.md`；本文件按建站阶段组织。
> 🚨 **执行前必读**：每个阶段开始前，先读本文件对应小节 + 该阶段入口文档 + `rules.md` 相关铁律；含中文/多语言数据一律用 UTF-8 文件承载（rules #44），禁止 PowerShell 管道传中文。

## 1. 建站启动（阶段 0-0.5）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| 未搜索参考站就建专辑/菜单/大类 | 跳过阶段 1.5/1.7/1.8 研究链 | rules #97 研究先行铁律：创建任何专辑/菜单/大类前必须通过 `check-research-ready.js`（≥3 站案例库或 collected structure/analysis）；全自动模式不豁免 |
| 商品数误判（首采 12 个、实际 116 个） | collect-site-data 分页/快照不全，或商品持续导入 | 商品基线以 `collect-site-data.js` 最新输出为准；建站期间若再导入商品，归类/属性/专辑方案须重跑数据采集后核对；计划写入 plan.md 商品总数 |
| 复用上次建站上下文（如沿用 Finish Color） | 未核实构建身份与当前业务范围 | 新构建显式归档，续跑保留同范围证据；先核实当前商品事实（rules #72）；颜色属性统一命名 Color（rules #91） |
| 首页精选商品卡商品不显示（占位卡） | 绑定脚本整体覆盖选择器，section_item_type 写成通用 collection；平台只认 product_collection_products/product_collection，不注入 product_list | 经 data-select.js 唯一入口写入；check-home-selectors 校验类型/handle/data；渲染级断言拦截占位卡（rules #117/#118） |
| 首页博客区空白 | 博客卡片选择器字段名是 blog（section_item_type=blog_collection_articles），按字段名 blog_collection_articles 匹配会漏绑 | 绑定脚本按 section_item_type 值识别，不按字段名；check-home-selectors 覆盖博客选择器 |
| QA 视觉未发现空卡 | 布局/视觉检查不校验数据选择器与真实商品卡 | render-check-expr 增加商品卡渲染断言（占位卡/空卡 exit 2，rules #118） |
| 属性总表出现 Price Range（价格被固化成货币区间） | AI 草稿把价格做成属性，价格与货币相关不应固化 | build-attribute-master 机械剔除价格类属性；价格过滤走系统原生 price filter（rules #120）；check-attribute-policy 门禁拦截 |

## 2. 数据采集与基线（阶段 1）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| llms.txt 新生成事实的目标语言错误或出现乱码 | site-data / plan.md / keywords 与目标语言不一致，或文本管道损坏 | 新生成事实使用目标语言并校验无 `\uFFFD`；线上原有合理多语言内容保留；`?handle={handle}` 属必需 endpoint 规则，不得当乱码删除 |
| 商品无变体（variants 空）导致打标/附加属性保存失败 | 平台数据异常商品 | 标记为例外清单写入 plan.md，跳过属性/tag 链路；不阻塞主流程 |
| PowerShell 管道中文变 `?` | PowerShell 5.1 `$OutputEncoding` 默认 us-ascii | rules #44：含中文/多语言的代码与数据一律用 `apply_patch` UTF-8 文件承载，禁止 heredoc/echo 管道；写入后回读校验 |
| 商品数报告错误（显示 200，实际数百/上千） | collect-site-data.js 默认 `--product-limit=200` 截断，汇总用已采集数而非接口 `total` | 默认全量采集；`site-data.json` 记录 `productTotal`；汇总与 preflight 报告真实总数（rules #105） |
| 分析样本取“前 12 个”固定商品 | generate-keywords.js 固定 `.slice(0,12)` | 由 collect-site-data.js 随机抽检 200+ 个（`sampleProducts`），generate-keywords 只读随机样本 |
| 基线只含前几百个却继续执行 tag/专辑/属性 | 无覆盖门禁 | `check-product-coverage.js` 对比接口最新 total 与去重商品数，不完整退出码 2；接入 preflight 启动/阶段 2b/4 与 check-build-gates |

## 3. 专辑与归类（阶段 2）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| 专辑无商品/归类失败 | collection update-collect-product 参数或商品 id 错 | 创建后回读 `get-collect-product-list` 确认商品数 ≥4（不足并入相邻或标注） |
| collection 布局文件缺失 | 未 add-template-file | `sync-collection-templates.js <theme_id>` 为强制同步步骤（rules #95）；collection.<key>.json 须创建并绑定 template_type；v6.38 由 sync-collection-templates.js 实际执行 product-collection/update 绑定并回读校验，check-collection-layout.js 门禁 |
| 专辑未保存 template_type（布局文件已建） | rules #95 写了绑定规则但脚本未实现 product-collection/update（文档-脚本落差） | v6.38：sync-collection-templates.js 实际绑定 + 回读断言；check-collection-layout.js 机械校验 |
| 布局标准只改了 collection.json，派生 collection.<key>.json 未同步 | rules #85 原只校验 base | v6.38：规范化放 sync-collection-templates.js（base 覆盖非 filter 部分、保留各布局 filter）；check-collection-layout 覆盖全部布局 |
| 集合横幅文字叠白底图不可读 / 方案1 color_scheme 漏配 | image_position=background 文字对比不足；v6.38 只配了 image_position/layout | v6.41 保守方案三件套：color_scheme=全局主体配色方案 default_color_scheme（settings_data color_schemes 第 N 个方案，禁纯黑 dark，随全局一致）+ image_position=top + layout=inside；normalizeBase + check-collection-layout 双向固化 |
| product-collection/update 清空未传字段（body_html/meta/图片） | 该接口为整表覆盖 | v6.38.1：绑定必须 info 全字段回传、仅改 template_type；事故 470-474 已恢复 |

## 4. 属性过滤体系（阶段 2b）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| 属性太少（仅 2 个） | 无最小属性硬门禁 | `build-attribute-master.js --min-attributes=4`（极端数据逃生并标注 plan.md）；按行业正交维度分析（rules #91） |
| 颜色属性名不统一（Finish Color） | 受上次建站影响/命名随意 | 颜色类属性统一命名 Color（机械兜底改名）；值补全 hex 走色块（rules #91/#98） |
| product_colors 条目缺英文逗号（末条或新增色） | 手写追加/join 末条无逗号，与全局配置编辑器格式不一致 | 每条 `名称: 色值,` 英文逗号结尾（含末条）；写入用 `entries.map(([k,v]) => k + ': ' + v + ',').join('\r\n')`；解析器按 `/\r?\n|,/` 拆分兼容（v6.55） |
| 与专辑高度重合的属性未丢弃（如 Tent Type） | 未做专辑重合检测 | build-attribute-master 值集与专辑名匹配率 ≥50% 整属性丢弃（rules #91） |
| prodattr 子项翻译乱码（`?`）未被覆盖 | apply-product-attributes 对已有子项只在"缺失"时补翻译，乱码被当已有值跳过 | 已修复（v6.30.4）：值与翻译文件不一致（乱码/漂移）即覆盖更新；回填后 `get-attr-all-and-items` 回读抽查 |
| 侧栏 filter 翻译缺失 | attribute-translations.json 乱码或未回填 | 翻译文件用 UTF-8 承载生成；`check-translations.js` 机械校验（键与 master 精确一致 + cn/ru 全量）；回填后读 collection.json lang_params 确认 |
| 模板 lang_params / 专辑 body_html 乱码（? / U+FFFD） | PowerShell 管道 us-ascii / 损坏值写入 | v6.38：check-name-encoding 纳入 collection 布局；check-collection-layout 全字符串扫描；1098 修复 collection.json（T/C Cotton cn）、footer-group 6 处、472 body_html |

## 5. 内容生成（执行阶段 3-4：方案规划 + 执行落地）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| 自定义页像简单介绍或文字墙 | 没有依据买家任务安排模块与证据 | 用 page-plan 的必需主题/问题和逐页设计核验；词数、FAQ 数量与自评分不能替代事实、可读性和真实视觉QA |
| 博客正文被清空（只剩标题/表格） | 违反 rules #86：update 只传部分字段，全量覆盖接口清空其他字段 | **更新必须全量提交**：先 info 取完整数据，连同 body_html/summary_html/meta/collection_ids/image/is_published 等全部字段一起 update；提交后 info 回读确认正文非空 |
| 正文用了 `<h1>` 或容器误判 | 混淆首个 HTML 标签、正文标题与主题页头 | **保存正文禁止 `<h1>`**（rules #100）：首个正文标题 H2、FAQ H3，允许容器在先；检查完整正文及渲染整页唯一 H1。受控主题首屏 H1须停用标准重复页头，不能仅检查开头标签 |
| 回读用 list 接口验证正文 | blog-article/list 不返回 body_html | 正文回读必须用 `blog-article/info` / `page/info` |
| 封面图缺失 | 未配置/未生成 | 封面优先采集图 → 商品图扩展（extend-canvas）→ 上传回填；博客封面 16:9 |

## 6. 装修（阶段 5）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| Hero/Slider 图太大（1440×1440）或太小（450px） | 1:1 商品图 + adapt；或 medium 偏小 | rules #98：slideshow_height 默认 **large（650px，约 40-50% 视口）**，背景用宽幅图（≥2:1）；禁止 adapt 配 1:1 图、禁止 medium |
| 拼贴卡混乱（banner-with-slider/lookbook/gallery 商品图） | 拼贴类 section 用商品图无网格 | 默认不启用拼贴卡；首页用规整结构（slider→tabs→collection-list→blog→testimonials→gallery）；商品卡统一 1:1、分类卡 4:3、博客 16:9 |
| Footer 菜单不渲染 | 菜单块绑定格式错：id=菜单树s_id 需为字符串、editId=菜单 DB id、section_item_data 留空；且菜单块**必须加入 block_order**（只写 blocks 不渲染） | 按 apply-footer-menus.js 格式绑定；Shop 用 s_id=2、Support 用 s_id=3；写入后回读 footer-group.json 确认 block_order 含菜单块 |
| 卡片间距不规整 | 未跑间距规范化 | `normalize-section-padding.js` + `theme-spacing-check.js --rule=neighbor`（rules #89）；每轮改结构后重跑 |
| 模板文案多语言缺失（lang_params 空） | home/header/footer 装修文案未补翻译 | 装修后遍历所有 `{text, lang_params}` 字段，非默认语言（如 cn/ru）缺失即补；含 em dash 等符号用 Unicode 转义或文件承载 |
| 多语言验证误判 | 静态抓 HTML 判定多语言（模板 JS 渲染，服务端只渲染默认语言） | 用无头 Chrome 加载 `/cn` `/ru` 后查 DOM 文本；不得用 `?lang=` 或静态 HTML 判定 |
| QA 视觉被弱化（跳过/建议性） | v6.30 优化误删视觉硬门禁 | 视觉检验为硬门禁：不可用/超时/critical → exit 2（rules #87/#98）；截图前滚动触发懒加载、移动视口同步移动 UA、布局检测滚动后执行 |


| 装修卡片 B2C/B2B 混用（B2C 卡片用于 B2B 或反之） | 未按模版族隔离：verify-theme 默认 identity 曾写死 B2C、回退词表/QA 词表为 B2C 词表 | 装修卡片严格按族使用与核对（B2C↔new_default_theme，B2B↔new_default_theme_b2b）：verify-theme/QA 自动探测 identity 并按族加载样例词表；同族样例缺失不回退跨族词表；卡片使用前用 check-section-schema.js 与同族样例/schema 核对键与类型（B2B/B2C 主卡片大多相似但存在小差异，且各有独有卡片，禁止跨族基准）；新增/修改卡片必须从实际模版文件取默认配置，禁止凭记忆/备份手拼（v6.55） |
## 7. 验收与发布（阶段 6）

| 现象 | 根因 | 修复/预防 |
|-----|------|------|
| llms.txt 目标语言错误/乱码 | 数据源语言不一致或文本管道损坏 | 见 §2；只校验新生成事实的目标语言与 `\uFFFD` 等乱码，保留合理原文及必需的 `?handle={handle}`，提交 customfile 后抓线上复查 |
| 发布后缓存旧页面 | 未刷新缓存 | 发布后 `reflush-shop-cache`（系统+Cloudflare 双刷新），正式域名（无 preview）复验 |
| 验收漏项 | 无机械清单 | 运行 preflight（site-builder-preflight.js）+ selfcheck + validate-links + check-content-strategy + check-translations；QA 全绿才交付 |

## 8. 机械门禁清单（提交前必跑）

```
node scripts/builder/site-builder-preflight.js          # 启动路由检查（不要求尚未生成的研究/基线）
node scripts/builder/check-research-ready.js            # 研究先行
node scripts/builder/check-content-strategy.js <theme>  # B2C/B2B 内容策略
node scripts/builder/check-translations.js              # 翻译键与 master 一致 + cn/ru 全量
node scripts/builder/count-words.js --file=<html>       # 仅词数口径；正文标题层级与渲染唯一 H1另查
node scripts/builder/validate-links.js                  # 菜单链接
node scripts/theme/normalize-section-padding.js <theme> # 卡片间距
node scripts/theme/qa-rendered-visual.js <theme> --vision=1  # 浏览器实测 + 视觉硬门禁
node scripts/base/selfcheck.js                          # skill 全链路
```

# 参考网站采集链路（域名发现 → 采集计划确认 → 深度采集 → 建站）
> 必读（v6.53）：本阶段只已读本节必读段落 + `preflight --stage` 输出的 keypoints；禁止通读无关文档（rules #102）。

> 智能建站整合增强（v5.0，用户规则 11/22/33.txt）：**在现有 skill 基础上整合，不替换**——采集引擎仍为 `collect-site-images.js`，research / framework / execute / decorate / acceptance 各阶段与产物全部沿用，本链路只做扩展接入。
> 目标：输入参考网站域名或行业关键词，输出**高质量、分类好的网站文字与图片数据**，供菜单 / 专辑 / 自定义页面 / 博客 / SEO-GEO 生成使用，最终服务"高质量建站"。

## 阶段总览

| 阶段 | 名称 | 关键产物 |
|------|------|---------|
| 1.5 | 域名发现与候选筛选 | `cases/candidate-sites.json`（候选池 + verified 探测 + 六维评分） |
| 1.7 | 采集计划确认（**新增确认点**） | plan.md 写入 `site_count`（10/15/20）+ `image_mode` |
| 1.8 | 深度采集（文字 + 图片 + 案例并行） | `collected/<domain>/{images,content,structure.json,analysis.json}` + `cases/case-library.json` |
| 3 | 建站方案预览（主确认点，沿用） | 方案预览（菜单/专辑/页面/图片来源摘要） |
| 4-6 | 执行/装修/验收（沿用） | 建站落地 |

> 双确认点语义：**① 采集计划确认（数量 + 图片模式）→ ② 建站方案预览 → 全自动执行**；模版装修两段式例外不变。

---

## 一、阶段 1.5：域名发现与候选筛选

### 1. 种子来源

- **用户提供域名**：以用户域名（竞品/品牌/行业网站）为种子，Agent 按品牌/行业/商业模式特征扩展相似站。
- **未提供域名**：Agent 用 web search 按关键词搜索（关键词来自 `generate-keywords.js`：用户提交数据 + 本店商品数据 + SEO 基线，产出 `keywords.json.searchQueries` 与 `searchStrategy`）。

### 2. B2B / B2C 分流（按当前店铺类型）

- 读取 `site-data.json.shop.shopType`：`10=B2C`、`20=B2B`。
- B2B 搜索目标：企业官网 / 工厂官网 / OEM·ODM / 批发商城 / 制造商独立站；关键词组合 `行业 + manufacturer/factory/supplier/wholesale/OEM/ODM/industrial`；禁止 C 端零售/平台站。
- B2C 搜索目标：DTC 品牌 / 品牌商城 / 垂直独立电商 / 消费品牌官网；关键词组合 `行业 + brand/store/shop/ecommerce/online store`；禁止工厂/批发/供应商站。
- `generate-keywords.js` 输出 `searchStrategy`（mode/positiveTerms/negativeTerms/typeQueries），Agent 按此搜索并排除平台站（amazon/ebay/aliexpress/walmart/etsy/temu 等）与博客/新闻/论坛/百科。

### 3. 候选池与探测

- 目标候选池 50-100 个 → 去重 → `site-probe.js` 轻量探测：
  - 探测项：HTTP 状态 / SSL / 首页 title / 商品信号（products·collections·价格·加购）/ 博客信号 / 询盘信号（RFQ·get a quote·send inquiry）/ 联系页 / robots.txt / sitemap.xml。
  - 输出：`candidate-sites.json` 每站 `verified` 字段（status/finalUrl/pageKb/ssl/signals/probedAt）。
  - 可访问性失败（打不开/非 200/长期失效）直接过滤；单站失败不影响整体，不足时从候选池补足或扩展搜索。

```bash
node scripts/builder/site-probe.js --sites="https://a.com,https://b.com"
node scripts/builder/site-probe.js --candidates=temp/site-builder/cases/candidate-sites.json
```

### 4. 六维启发式评分（AI 决策，脚本执行）

| 维度 | 权重 | 评分依据（抓取证据，无第三方数据时降级标注） |
|------|------|------|
| 行业匹配 | 30% | 是否目标行业、是否符合 B2B/B2C、商品相关性（AI 判断） |
| 可访问性 | 10% | HTTP 200 / SSL / robots·sitemap / 页面可访问 |
| 内容量 | 15% | 商品数量信号、页面数量、内容丰富度 |
| 设计信号 | 25% | 首页结构、Banner、分类/详情页布局、移动端体验（AI 判断） |
| SEO 信号 | 15% | meta 完整性、H 结构、sitemap/robots、FAQ/Schema 信号 |
| 活跃度 | 5% | 内容/商品更新、博客与社交活跃信号 |

- AI 将评分写入 `candidate-sites.json`（`score` + `scoreBreakdown`），按分数排序取 Top N（默认 15，最低 10）。
- 缓存：URL 缓存避免重复搜索；站点分析缓存 30 天（`--force` 覆盖，见阶段 1.8）。

### 5. 安全要求（22.txt §15）

- SSRF 防护：拒绝 localhost / 内网 IP（10/127/169.254/172.16-31/192.168/::1/fc::/fe8-feb::）/ 非 80/443 端口（`site-probe.js` 与采集器统一实现）。
- 外部请求：超时控制、频率限制、UA、错误隔离；单站点失败不影响整体。
- 页面抓取大小上限 8MB、图片下载 URL 同样过 SSRF 防护；下载并发可用 `--dl-jobs` 调整。


---

## 二、阶段 1.7：采集计划确认（新增轻量确认点）

深度采集前展示候选清单摘要，请用户确认：

1. **参考网站数量**：`10 / 15（推荐）/ 20`（最低不低于 10）。
2. **图片模式**：
   - `1=ai_generate`：已已配置 AI 生图模型（`config/image-ai-config.json` + 密钥），未配置时该选项不可选；
   - `2=local`：已用户指定本地图片文件夹；
   - `3=website_download`：已有确认的参考网站，下载其高质量图片并自动分类。
3. **默认值**：有网址 → `website_download`；无网址 → `local`（有文件夹）→ `ai`（已配置）→ `skip`。
> 🚨 **图片源硬门禁（v6.66，rules #113）**：无 AI Key 且无本地文件夹时 image_mode 禁止 skip，必须 website_download；框架/装修前 check-image-source.js 三源至少其一可用，违者 exit 2；仅用户显式确认无图建站可跳过（plan.md 记录）。
> 🚨 **全自动模式默认链（v6.58）**：智能建站触发全自动（用户对话授权「后续步骤自行计算即可，不已确认」）时，若 ①无用户网址、②无本地图文件夹、③AI 生图未配置 → **默认 `website_download`**：使用研究链（阶段 1.5-1.8）已发现的 Top N 参考站作为图片来源，plan.md 记录 `site_count` / `image_mode` / 来源站点清单与「采集图仅测试/占位、上线前替换为自有或授权内容」；深度采集执行 `--images=1`（受 rules #81 总量上限）。仅当参考站采集不可行/全部失败时才降级：店铺商品图扩展（extend-canvas）→ 最后才是 `skip`（标注缺图）。全自动授权视为用户对采集计划确认点的书面授权（覆盖「仅限用户确认参考网站」护栏），采集图仍须上线前替换。

确认后写入 plan.md：`site_count` 与 `image_mode`；深度采集只跑 Top N，且仅在 `image_mode=website_download` 时下载图片（否则 `--images=0` 只采文字）。

---

## 三、阶段 1.8：深度采集（文字 + 图片并行）

### 1. 执行命令

```bash
node scripts/builder/collect-site-images.js \
  --sites="<Top N 站点列表>" \
  [--top=N] [--images=0|1] [--cases] [--force] [--resume] \
  [--candidates=temp/site-builder/cases/candidate-sites.json] \
  [--out-root=temp/site-builder/collected] [--max-pages=20] [--jobs=6]
```

| 参数 | 说明 |
|------|------|
| `--top=N` | 只采集评分 Top N 站（读取 candidate-sites.json 的 score，缺省按顺序） |
| `--images=0|1` | 是否下载图片；`image_mode` 非 website_download 时用 `0`（只采文字） |
| `--force` | 忽略 30 天分析缓存，强制重采 |
| `--candidates` | 候选清单路径（默认 `temp/site-builder/cases/candidate-sites.json`） |
| `--cases` | 案例模式：追加 site-case.json / analysis-src.json / 汇总 case-library.json |
| `--resume` | 断点续跑（跳过已完成站点） |
| `--dl-jobs` | 图片下载并发（默认 = jobs×2） |
| `--render=0|1` | 浏览器渲染采集（默认 1：CDP 加载+滚动+Network 实载图片，banner 优先） |
| `--scrolls=3` | 渲染滚动轮数（触发懒加载） |
| `--max-total-images=500` | 全局图片总量上限（默认 500；homepage/hero-banner/carousel/blog_cover 全保留，其余按质量删减进 rejected；0=关闭） |

### 1.5 图片总量控制与路径确认（v6.12）

- 深度采集完成后执行全局缩减：`--max-total-images=500`（默认），重点分类（homepage/hero-banner/carousel/blog_cover）全保留，其余按质量删减；删除进 rejected 并同步 image_catalog（rules #81）。
- 可单独重跑缩减：`node scripts/builder/reduce-collected-images.js [--out-root=temp/site-builder/collected] [--max-total-images=500]`。
- **采集完成确认环节（阶段 2 前）必须展示 collected 目录绝对路径 + 分类统计 + 缩减后总数**，作为装修 `--local-images` 直连目录供用户确认。

### 2. 文字分类采集（33.txt）

每站 DOM 只解析一次，同时产出图片与文字。文字按用途分类到 `collected/<domain>/content/`：

```
content/
├── menu/menu.json          导航树（name/url/path/url_type，扁平清单，层级由 AI 归类）
├── homepage/hero.md        首页主视觉：主标题/副标题/CTA/核心文案
├── homepage/modules.md     首页其余模块文案
├── pages/<handle>.md       自定义页（about/service/contact/faq/shipping 等）
├── blog/article-list.json  博客列表（标题/摘要/URL/meta，含 Blog/News/Article/Knowledge/Guide 页）
├── blog/<slug>.md          博客正文草稿
├── seo/meta.json           每页 title/description/keywords
├── seo/colors.json         配色频率（v5.4：AI 归纳 color_scheme/visual_style，见 [style-collection](./style-collection.md)）
├── products/categories.json 商品分类（仅从菜单/首页模块推断，**不采集商品页/分类页**）
├── brand/brand.md          品牌/公司/故事素材
├── trust/trust.md          认证/实力/评价素材
└── faq/faq.md              FAQ 问答素材
```

- **噪音过滤**：剥离 script/style/iframe/cookie 横幅/登录注册/广告弹窗/页脚重复/隐私政策等低价值内容。
- **AI 二次处理**：脚本产出 raw 草稿后，Agent 逐站做语义归类复核、噪音复核、内容质量评分，写入 `analysis.json`（industry/positioning/designStyle/coreFeatures/qualityScore/contentStats/reusableSections/waimaoyaFit）。
- **博客文章采集（v6.1，88.txt）**：Blog/News/Article/Knowledge/Guide 页采集标题/正文/分类/时间/标签/封面，输出 article-list + 正文草稿 + blog_cover/blog_content 图，供博客生成参考（规范见 [blog-content](./blog-content.md)）。
- **批量并行分析**（v5.1）：对话内批量并行——同一轮并行读取 N 站 `analysis-src.json` / `content/` 并补齐分析字段（不拆子任务），避免 15 站串行瓶颈。

### 3. 图片采集（沿用现有 16 步逻辑）

- 图片下载逻辑不变：尺寸/内容/用途/背景分析、过滤、分类（homepage/hero-banner/carousel/section-banner/custom_page/blog_cover/blog_content + pc/mobile），**继续排除商品图**。
- **banner 优先（v5.3）**：默认浏览器渲染采集（CDP 加载+滚动+Network 实载图片），banner/轮播大图优先采集与保留（URL 特征/大 width 参数/宽高比），产品图判定仅限明确商品卡片上下文；`--render=0` 关闭、`--scrolls=N` 调整滚动轮数。
- 仅在 `--images=1`（image_mode=website_download）时下载；文字采集不受影响。

### 4. 每站输出

```
collected/<domain>/
├── images/                 图片分类素材库（--images=1 时）
├── content/                文字分类素材库
├── pages.json              采集页面列表（无商品页）
├── image_catalog.json      图片目录
├── structure.json          页面清单/菜单/模块统计
├── analysis.json           站点分析（AI 补齐）
├── site-case.json          --cases 案例骨架
├── analysis-src.json       --cases 页面分析素材
├── task_status.json        断点续跑状态
└── report.html / error.log 报告与错误
```

### 5. 效率、稳定、恢复

- 并发：多站并行（jobs 5-10）、页内图片下载队列、文字与图片同一次 DOM 解析并行产出。
- 稳定：队列任务、`--resume` 断点续采、失败自动重试一次、单站失败错误隔离。
- 恢复：站点打不开自动从候选池补足；搜索失败调整关键词重搜；AI 分析失败重新入队。
- 缓存：URL 缓存、30 天站点分析缓存（`--force` 覆盖）、图片避免重复下载。

### 5.5 稳定性加固（v6.5：崩溃兜底 / 心跳 / 内存门控 / 监督重启）

> 背景：采集器以多站并发 + 多页渲染（CDP Chrome）运行时，曾出现进程被静默终止（无 stderr、无系统事件）。根因：并发叠加资源压力（jobs=6 时最多 6 站 × 3 页 = 18 个 Chrome 实例 + 12 路下载），且脚本无崩溃兜底与自动恢复。已做以下加固：

1. **全局崩溃兜底**：uncaughtException / unhandledRejection / SIGTERM / SIGINT 一律落盘 temp/site-builder/collect-crash.log 并以非 0 退出码结束，杜绝静默退出。
2. **心跳文件**：temp/site-builder/collect-progress.json（每 30 秒 + 站点切换时写入：pid/phase/当前站点/完成数/内存/时间戳），供监督器与人工监控。
3. **内存门控**：--max-rss-mb=2200（默认），rss 超限时任务降速等待（最多 2 分钟），避免并发叠加 OOM。
4. **全局渲染并发闸**：--render-concurrency=4（默认），限制同时运行的 CDP Chrome 实例数（跨站点全局计数）；每个渲染调用另带硬超时（timeoutMs+15s，kill Chrome + WS 关闭兜底 reject）。
5. **监督器自动重启**（推荐入口）：collect-supervised.js 包装采集器——异常退出自动 --resume 幂等续采并**降并发**（jobs 4→3→2），心跳停滞超过 --stall-min=12 分钟自动终止重启，最多 --max-restarts=3 次，全程落盘 collect-supervised.log。安全与效率兼顾：正常时全速，异常时自动降速续跑。

```bash
# 推荐：监督式深度采集（崩溃自动续采 + 降并发）
node scripts/builder/collect-supervised.js --sites="<Top N 站点列表>" --top=N --cases --images=1 --force [--max-restarts=3] [--stall-min=12]

# 或直接运行采集器（新增参数）
node scripts/builder/collect-site-images.js --sites="<Top N 站点列表>" [--max-rss-mb=2200] [--render-concurrency=4]
```

### 6. 内容门禁（进入 research/framework 前）

- 深度采集完成后硬校验：≥80% 站点 `content/` 子文件夹非空且 `analysis.json` 关键字段（industry/designStyle/qualityScore）已补齐。
- 不达标 → 补采失败站或降级标注（sourceConfidence=low）后进入 framework，**不静默通过**。


---

## 四、与建站逻辑的衔接（44.txt）

- **菜单**：AI 综合"采集站聚合菜单（多站 `content/menu/menu.json` 汇总）+ research-ia.menuTree + 用户提交数据 + 本店商品数据"动态生成；链接类型仅 **home / collection / page / blog / external**，一般不直接链商品详情页与单篇博客；一级上限 logo-center ≤5 / logo-left ≤6，超出归纳二级/三级；B2B/B2C 差异化。
- **商品专辑**：参考采集站商品分类推断（`content/products/categories.json`）+ research-ia.collectionDims + 本店商品数据；标题/描述/SEO 三要素按 SEO/GEO 分析生成；创建后挂载菜单。
- **自定义页面**：参考 `content/pages/*.md` 与 `content/brand|trust|faq` 的结构与表达生成正文与 SEO（不照搬原文，只做行业参考）。
- **博客**：参考 `content/blog/article-list.json` 的主题/标题/摘要结构生成 3~5 篇行业博客并配封面图。
- **图片来源**：`site-assets.js --mode=site|local|ai` 按 image_mode 锁定首选来源，无图时按原链降级并在方案标注。
- **图片路径确认**：方案预览展示 `temp/site-builder/collected` **绝对路径**与分类统计，作为 `--local-images` 直连目录供用户确认。

---

## 五、逻辑整合说明（v5.0 审查结论）

| 问题 | 整合对策 |
|------|---------|
| P1 采集阶段定位冲突 | 统一为 1.5 发现 → 1.7 确认 → 1.8 深度采集一条链，execute 只做前置复核 |
| P2 数量口径（≥20 vs 10/15/20） | N 由确认点决定，选 20 时保持原有能力；sourceConfidence：N≥15 high / ≥8 medium |
| P3 数据源重叠（research-raw vs candidate-sites） | candidate-sites Top N 为 research 主池，关键词搜索为补充池 |
| P4 确认点数量 | 轻量采集计划确认 + 建站方案预览（主确认），二段式语义不变 |
| P5 文字采集与 --cases 素材重复 | 扩展 extractPageAnalysis 为完整文字提取，一次解析产出全部 |
| P6 图片模式与优先级链 | 确认点锁定 image_mode，site-assets --mode 落地，无图降级原链 |
| P7 目录结构 | 不新建根目录，`collected/<domain>/` 内新增 content/ + structure/analysis |
| P8 商品页规则 | 维持不采集商品页/分类页/商品图，products 仅菜单/首页推断 |
| P9 安全缺口 | site-probe 与采集器统一 SSRF/内网/端口防护 |
| P10 评分口径 | 统一六维启发式权重表（见上），无第三方 SEO 数据降级标注 |

## 合规要求

- 图片下载**仅限用户确认的参考网站且用户在采集计划确认中选定 website_download**；域名发现（候选站搜索/探测）属建站分析，允许执行，但不涉及图片下载。
- 采集图片/文字仅作测试/占位与行业参考，**上线前替换为自有或授权内容**；不复刻第三方布局/代码/品牌元素。



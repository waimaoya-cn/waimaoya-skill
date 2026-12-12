# 同行高质量独立站深度采集（必做铁律 · 4–8 站 · 10 分钟硬上限 · v10 框架）

> 目的：采集 **4–8 个高质量同行独立站**（按店铺类型分流 DTC/B2B），形成**类别知识库**，用于完善商品 GEO（表达层）与商品优化（SEO 长尾）。
> **行业信息只增强表达层，不充当商品事实**；多品类站点按类目隔离，杜绝串类污染。
> **铁律（rules #22 + R11 + R12）**：范围含商品时本步骤**必须执行**；未通过 research-gate 前，商品/实体 GEO 写任务被 geo-runner exit 3 拒绝。
> **v10 用户铁律（2026-08-22）**：全店采集从「10–15 站 × 12–16 页 × 20 分钟」压缩为「**4–8 站 × 每站 10 页 × 10 分钟硬上限**」；超时自动断掉、判定超时、结束采集并降级。

## 前置与触发

- 范围含商品 → **必须执行**（硬门禁：research-gate 未通过 → product-geo-write / entity-geo-write 拒绝）。
- 范围仅专辑/页面/博客（无商品）→ 按需执行（增强实体表达层），同样走 research-gate。
- 所有目标类目均须有知识库条目（该类无有效站 → 降级标注 + AI 行业知识兜底，但不得整体跳过调研）。

## 采集规模（v10 用户铁律）

- 全店目标：**4–8 个高质量同行独立站**（默认 6–8；核心类 ≥2 站、次要类 ≥1 站，按类目覆盖分配）。
- 每站采集量：**≤10 页**（默认 10）——目标类目商品页 ≥6 + 分类页 1–2 + FAQ/指南 1 + About/品牌页 1。
- 并发：**crawler 4–8**（确认单可调）——**多站并行、单站串行**。
- 硬性下限：有效站 ≥6 达标；4–5 降级标注继续；<4 → research-gate exit 2 阻塞补采。

## 时间预算与硬上限（v10 用户铁律）

- **预计 5–8 分钟**（8 站 × 10 页、.NET 单通道、请求间隔 ≥2.5s：单站 10 页约 30–60s，多站并行取最慢站）。
- **硬上限 10 分钟**：超过 10 分钟**强制停止**——geo-runner research 任务 timeoutMs=600000（超时 kill + 自动降级）；采集器内置 elapsed 检查（≥600000ms 立即停止并落盘已采数据）；research-gate 按有效站数判定（≥6 达标 / 4–5 降级 / <4 exit 2 阻塞）。
- 预算分配：候选站预检 1–2 分钟 → 抓取 3–5 分钟（4–8 站并行、单站串行）→ 去噪/归纳 1–2 分钟 → 报告/门禁 0.5 分钟。
- **超时判定**：采集器每页后检查 elapsed，≥10 分钟立即 break 并落盘；runner 任务超时强制 kill；标记 research done 时若超时自动标注 timedOut=降级；research-report.json 的 degraded=true 如实反映。

## 采集客户端与限流纪律（硬性，v10 单通道）

> 背景（2026-08 实测）：多家 Shopify/Cloudflare 站对 **curl 按 TLS 指纹直接 429**；Node fetch 初始可用，但约 6–12 次请求后也被限流转 429/断连；**PowerShell Invoke-WebRequest（.NET 指纹）实测通过率最高**。
> **v10 优化（框架层面）**：Windows 采集器默认 .NET 直连单通道；macOS/Linux 直接使用 Node `fetch`，不要求安装 PowerShell。products.json 拉取同样遵循当前平台单通道并内置 UTF-8 BOM 剥离。

1. **客户端选型**：Windows 默认 `powershell.exe`（.NET Invoke-WebRequest，URL 与临时路径只通过子进程环境变量传递）；macOS/Linux 直接使用 Node `fetch`；**curl 仅作连通性探测，禁止作为默认采集客户端**。
2. **单站顺序抓取**：同一站点并发恒为 1（不并行打同一站，避免触发限流）；多站之间并行 ≤4–8。
3. **节奏**：请求间隔 ≥2.5s（默认 2.5s + 0.5–0.6s 随机抖动）；**每站每轮 ≤10 页**；轮间冷却 ≥30s 再继续同一站（预算内）。
4. **退避**：连续失败 3 页 → 停该站 15s；收到 429 → 停该站 15s 再试（期间轮换其他站），仍 429 → 跳过该站；单站失败率 >50% → 停止该站剩余页面并标记低质量。
5. **失败文件保护**：同 URL 已存在 `STATUS: 200` 的有效内容时，**禁止用失败结果覆盖**。
6. **10 页获取策略**：先用 `products.json?limit=250` 一次拉取商品清单（.NET 单通道，BOM 剥离；handle/title → 商品 URL 列表），再按「分类页 1–2 → 商品页 ≥6 → FAQ/指南 1 → About 1」顺序抓取；站点限流严重时，可先将 products.json 的结构化商品数据落盘为商品页内容（记录商品 URL），再分批补抓关键 HTML 页。
7. **每站验收**：unique URL ≥10 且 OK（200+有正文）≥8 计达标；不足的在 research-report.json 如实记录 pages 数，不计入达标数。

## 超时与稳定执行（硬性，v10）

- **单页超时 ≤15s**：连接/读取任一超时立即放弃该页，**不挂起、不无限重试**，直接抓下一个页面。
- 重试 ≤1 次且间隔 ≤2s；超时/4xx/5xx/429 一律按失败处理并进入退避逻辑。
- 抓取器全程 try/catch 兜底，任何单页异常不影响整站/整体流程；异常写 `temp/geo-workflow/research-errors.log`。
- **全局 10 分钟强制停止**：采集器每页后检查 elapsed；≥10 分钟立即停止全部抓取，落盘已采数据并生成报告；geo-runner 任务超时（timeoutMs=600000）同样强制 kill 并按已采数据降级；research-gate 按有效站数判定（≥6 达标 / 4–5 降级 / <4 exit 2）。

## 双质量标准（垃圾丢弃）

### 标准 A：网站级（一票否决）

保留：英文站 + 品牌站/专业商城（真实品牌、真实商品、可访问 HTTP 200 响应 <15s）+ 有目标类目商品页（正文/参数表/FAQ/结构化数据）。

否决：平台站（amazon/ebay/aliexpress/综合平台/社交媒体）、铺货站/采集站/代销站、AI 内容农场/站群/SEO 垃圾站、纯图片站、JS 空壳无内容（如整站 JS 跳转 lander）、404/重定向循环、超时/拒绝连接、内容与查询无关、非英文、无可验证品牌信息。

### 标准 B：站内数据级（丢弃）

有效：商品页正文 ≥200 词**或**含参数表/FAQ 结构；标题为真实商品命名（非关键词堆砌）；信息与目标类目相关；文本可读、可提取。

丢弃：无正文、标题堆关键词、模板/重复页、与目标类目无关、参数缺失且无描述、抓取失败/超时、反爬占位内容。

### 页面去噪（抓取后必做）

- 移除：导航栏、页脚、侧边栏、广告、弹窗、Cookie 横幅、推荐位/相关产品、“订阅”块、评论组件外壳。
- 保留：商品正文、标题层级（H1/H2/H3）、参数表、FAQ、规格、结构化数据（JSON-LD/schema）、分类路径。
- 提取精炼单元（每页）：标题模式、卖点短句（≤3 条/页）、参数维度（仅维度名）、FAQ 方向（≤5 条）、检索表达、分类路径；**不复制整段文案、不采集商品图**。

## 类目隔离（防串类，硬规则）

1. 候选站若为**多品类独立站**（如手表+服装），通过 URL 路径/导航/标题相关性**只采目标类目页面**；无法定位目标类目页的站点不计入该类有效站。
2. **提取单元强制打类目标签**（标题模式/卖点/维度/FAQ 方向/检索表达/分类路径均带 `category`）；跨类内容一律丢弃。
3. **知识库按类目隔离**：`category-knowledge.json` 以 `category` 为键存储；生成商品 GEO 时**只允许引用该商品所属类目的知识库**。
4. 校验：`geo-quality.js` 检查“知识库引用类目 == 商品类目”，并抽查跨类污染（如服装商品引用手表 FAQ → 拦截）。

## 数据隔离与防污染（硬性，rules R13）

- **每轮从零**：`geo-runner.js --reset` 归档并清空旧产物；本轮调研数据只存在于 `temp/geo-workflow/`，**禁止读取历史归档（geo-workflow-archive-*）或沿用旧知识库/旧采集**。
- **单站隔离**：每站独立目录 `temp/geo-workflow/research/<站点>/`；外部 `sites.json` 中的 `dir` 仅作为站点子目录名，`geo-research.js` 会强制锚定到该路径，禁止写入 Skill 根目录或其他位置。每页文件头含 `URL:` + `SITE:`；写入前校验 URL host == 站点配置 host，**跨站 URL 拒绝落盘**。
- **知识库溯源**：category-knowledge.json 每类条目必含 `source_sites`（本轮站点域名数组，可空）或 `source`（competitor/industry/inferred）；research-gate 对缺失来源标注 exit 2 拒绝。
- **多店强绑定**：调研数据与绑定站点强绑定（R9），research-report.json 记录绑定站点 URL；绑定不符 → 停止。

## 步骤（v10 框架流程）

1. **店铺类型分流**：`base/init` 取 shop_type——B2C（10）→ DTC/高质量独立站商城；B2B（20）→ B2B 独立站；都过滤平台站。
2. **商品聚类**：基于 site-data.json 聚类（**≤20 类**，按商品量优先核心类）；聚类门禁：类别名可读性 + 代表商品抽查。
3. **候选站预检（v10，替代长耗时搜索）**：优先从**高质量同行站候选库**（历史已验证可抓取的品牌/专业站，按店铺类型分流）选取 8–12 个候选，用 **.NET 单请求连通性预检**（GET 首页或 products.json，15s 超时）验证可达性；不足时再用每类 1–2 个长尾查询补充。预检总耗时控制在 1–2 分钟。
4. **网站级筛选**（标准 A）→ 保留 **4–8** 候选站（默认 6–8）。
5. **抓取**：4–8 优质站 × **每站 10 页**（商品页 ≥6 + 分类页 1–2 + FAQ/指南 1 + About 1），多站并行 4–8、**单站串行**，执行「客户端与限流纪律」与「超时与稳定执行」；全局 **10 分钟强制停止**。
6. **数据级筛选 + 去噪 + 归纳**（标准 B）→ 精炼单元（类目标签）→ 类别知识库。
7. **类别知识库** `category-knowledge.json`（TTL 30 天，按类目隔离，每项标来源 competitor/industry/inferred 与置信度）。
8. **输出 `research-report.json`**（schema 见下）→ 触发 research-gate 硬门禁。

**竞品/行业信任信息（认证、成立年份、客户案例、第三方平台等）不进本店 GEO 事实层**；信任信号只来自本站可验证源（trust-data.json，见 product-geo.md Trust Layer）。

## research-report.json schema（research-gate 硬门禁依据）

```json
{
  "at": "ISO 时间",
  "shop_type": 10,
  "categories": ["category-a", "category-b", "..."],
  "validSites": [
    { "url": "https://example.com", "type": "brand|specialty", "category": "category-a", "pages": 10, "quality": "A", "confidence": 0.9 }
  ],
  "validSiteCount": 6,
  "discarded": [ { "url": "https://bad.com", "reason": "platform/empty/irrelevant" } ],
  "discardedCount": 4,
  "categoryCoverage": { "category-a": 3, "category-b": 2 },
  "confidence": 0.8,
  "elapsedMs": 480000,
  "degraded": false,
  "errors": []
}
```

> `pages` 必须为去重后 **OK（200 + 有正文）** 页面数；未达 8 页的站点如实记录并视为「未达标」，由 degraded 字段体现整体降级。

## 从表达库到推荐问题研究

站点数只度量采集，不度量推荐能力。保留现有采集门禁，但每类需归纳真实购买查询、选型维度、适用条件和误选风险；记录具体 URL/摘录/日期/来源身份。专业解释优先原厂资料、官方指南与标准发布方；同行用于术语和问题发现。未取得资料的知识标未知或推导。任何行业参数、认证、性能不能移植成本商品事实。图片采集保持用户范围要求。

## 知识库结构与用途（三层）

字段：market_summary / expression / attribute_dimensions / faq_patterns / search_expression / category_path_patterns / comparison_dimensions / pitfalls / source（competitor|industry|inferred）/ source_sites（本轮站点域名数组，R13 溯源）/ confidence。

用途：
1. **表达模式**（措辞/卖点短句）——供 summary/semantic_content/key_features 等表达层参考。
2. **意图与检索表达**（FAQ/review/search）——供 faq/search_terms 参考。
3. **维度完整性提示**（只提示“这类商品通常有哪些规格维度、本站是否漏填”）——不填充任何值。

**事实禁止**：竞品参数/认证/性能/MOQ 等一律不进 GEO 事实字段（specifications/commercial_info/compatibility/limitations/not_suitable_for/product_attributes）；`geo-quality.js` 黑名单硬校验兜底。

## 防同质化

知识库只提供“维度清单/表达框架”；每个商品生成时必须注入本站独有信息（标题原词/变体/属性），生成后类别内相似度抽查。

## 降级与报告

- 有效站 ≥6 → 达标；4–5 → degraded=true 低置信度继续（报告标注）；<4 → research-gate exit 2 阻塞补采。
- **超时（≥10 分钟）→ 强制停止并按已采数据降级**（不阻塞后续，但须已有已采数据）。
- 输出 `temp/geo-workflow/research-report.json`：候选数/有效站数（含 URL/类目/页数）/丢弃数及原因/耗时/置信度/错误日志/类目覆盖。

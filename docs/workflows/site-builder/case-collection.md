# 网站案例采集（域名扩展 + 结构化案例库 + 分类图片复用）

> 智能建站的案例增强能力（用户规则 v4.9）：用户提供 1 个或多个网址（或行业方向）时，**自动扩展相似站 → 采集视觉素材与页面结构 → 输出行业案例库**，供 AI 建站模板分析、视觉风格学习、装修模块提取与 WaiMaoYa 模板设计参考。
> 🚨 **不采集商品页/分类页**（product/category/collection/cart/checkout 一律排除）；图片用于测试/占位，上线前必须替换为自有或授权图片。
> 🚨 v5.1：深度采集（文字+图片+案例）的完整规范见 [domain-collection](./domain-collection.md)；本文件只保留 `--cases` 差异点。

## 触发条件

- 用户提供了 1 个或多个目标网址（种子域名）。
- 用户给出行业方向且希望采集案例（Agent 先 web search 找约 10 个优秀站，再走本流程）。
- 未提供网址 → 不执行本流程，走原逻辑（本地文件夹 > AI 生图 > 跳过）。

## 一、域名扩展（种子域名少时）

用户只给 **1-2 个域名**时，Agent 用 web search 按**种子域名的品牌/行业/商业模式特征**搜索相似跨境独立站，补充至**约 10 个**：

1. **特征提取**：从种子站首页/About 提取行业、品类、商业模式（B2C/B2B）、目标市场（欧美）。
2. **相似站搜索**：按"行业 + 品类 + 欧美品牌官网/独立站/专业商城"长尾词搜索；禁止搜热门/平台词（amazon/temu 等）。
3. **过滤规则**（沿用 research.md）：排除 amazon/ebay/wikipedia/youtube/facebook 等平台与百科/社交；优先**品牌官网 / 厂家网站 / 行业网站 / 专业商城**（特征：含 Products/Collections/About Us/FAQ/Blog/Catalog/Contact）。
4. **质量优先**：欧美市场品牌官网、跨境电商独立站、视觉设计优秀、页面结构完整、营销模块丰富。
5. **候选清单**：写入 `temp/site-builder/cases/candidate-sites.json`：

```json
{
  "industry": "无人机",
  "generatedAt": "2026-08-12T00:00:00.000Z",
  "sites": [
    { "url": "https://store.dji.com/", "source": "seed", "note": "用户提供" },
    { "url": "https://store.holystone.com/", "source": "expanded", "note": "同行业欧美品牌官网, 视觉优秀" }
  ]
}
```

- `source`: `seed`（用户提供）/ `expanded`（Agent 搜索补充）
- `note`: 一行相关性/质量说明（Agent 填写，供采集与方案预览引用）
- 数量：**约 10 个**即可，不追求大量；优先行业头部品牌。
- **探测与评分**：候选先经 `site-probe.js` 探测（HTTP/SSL/信号）写 verified，AI 按六维启发式评分写 score（见 [domain-collection](./domain-collection.md)）；按采集计划确认数量 N 取 Top N（10/15/20）。

## 二、案例采集执行（--cases 模式）

```bash
node scripts/builder/collect-site-images.js \
  --sites="https://a.com,https://b.com,..." \
  --cases \
  [--out-root=temp/site-builder/collected] \
  [--max-pages=20] [--jobs=6] \
  [--qwen-filter] [--resume]
```

`--cases` 与普通采集共用 16 步流程（URL 处理/页面评分/分类/图片提取/过滤/下载/分类整理/数量控制），差异仅在**产出物**：

### 采集范围（不采集商品页）

- **URL 范围**：首页 / solution / blog / about / support / brand / company / process / service（每站 20-30 个以内）。
- **排除**：product/products/collection/categories/catalog/cart/checkout/wishlist/account/login/register/track-order/order-status 等（沿用 `EXCLUDE_PATTERNS`）。
- 避免：大量重复商品页面、无价值参数页面、登录页面、购物车页面。

### 图片分类（沿用现有体系，无 product/category）

```
images/
├── homepage/          首页 Banner、hero、营销图
├── hero-banner/       banner/hero/swiper/slider 大横幅
├── carousel/          轮播图（完整 slide）
├── section-banner/    普通 section 配图
├── custom_page/       company/ factory/ process/ service/ brand/ other/
├── blog_cover/        博客文章封面（首图/hero 区）
├── blog_content/      博客正文图
└── pc/  mobile/       设备子层（与上述分类并列）
```

> 分类图在装修时按任务类型分类感知匹配复用（decorate-images.js v4.8b：slider→hero-banner|homepage|carousel，blog→blog_cover|blog_content 等）。

### 案例产出（--cases 专属）

每站 `temp/site-builder/collected/<domain>/`：

- `analysis-src.json`：页面分析素材（每页 title / H1-H2 / 菜单 / CTA / section 特征 / FAQ/评价/博客/订阅标记），供 Agent AI 结构化解读；**不存原始大 HTML**（控制体积）。
- `site-case.json`：案例骨架（客观数据 + 待 AI 补齐的分析字段）：

```json
{
  "siteName": "...", "url": "...", "domain": "...",
  "industry": "", "positioning": "", "designStyle": "", "coreFeatures": [],
  "pageStructure": { "home": {}, "marketing": [], "blog": [] },
  "reusableSections": [],
  "waimaoyaFit": { "useExisting": [], "needNew": [] },
  "recommendedPageStructure": [],
  "imageCategories": {}, "imageTotal": 0, "sourceConfidence": "medium"
}
```

行业汇总 `temp/site-builder/cases/case-library.json`：

```json
{
  "generatedAt": "...", "industry": "", "siteCount": 10,
  "cases": [ /* 每站 site-case.json */ ],
  "designPatterns": { "colors": [], "layouts": [], "moduleFreq": {} },
  "sourceConfidence": "high|medium|low"
}
```

## 三、Agent 结构化分析（AI 决策，脚本执行）

采集脚本只做**机械采集与汇总**；行业分析与案例解读由 Agent（AI）完成：

1. 读取每站 `analysis-src.json`（页面标题/H1-H2/菜单/CTA/section 特征）。
2. 逐站补齐 `site-case.json` 分析字段：
   - `industry`：行业（如 无人机/户外电源）
   - `positioning`：网站定位（品牌官网/专业商城/厂家直销/高端/性价比）
   - `designStyle`：设计风格（深空科技蓝·极简白 / 工业黑金 / 北欧极简等）
   - `coreFeatures`：核心特点（3-5 条）
   - `pageStructure`：首页/营销页/Blog 结构分析
   - `reusableSections`：可复用装修模块（hero/信任条/分类/热销/FAQ/博客等）
   - `waimaoyaFit`：适合 WaiMaoYa 实现——`useExisting`（已有装修卡片）/ `needNew`（需新增卡片）
   - `recommendedPageStructure`：推荐页面结构
3. 汇总 `case-library.json`：行业设计模式归纳（配色/布局/模块频次）+ `sourceConfidence`。

> 若搜索或采集不足（<5 站）：`sourceConfidence` 标注 low/medium，方案预览中提示"案例来源不足"，降级为行业知识生成。

## 四、与智能建站工作流的衔接

- **阶段 2 research**：案例库 `case-library.json` 与 `research-ia.json` 互补——前者偏**视觉/结构/模块**，后者偏 **SEO/专辑/页面**。
- **阶段 3 framework**：`case-library.designPatterns` 与各站 `waimaoyaFit` 作为模板结构、配色、装修卡片选择的参考（菜单/专辑/页面仍以 research-ia 为准）。
- **阶段 5 decorate**：采集目录 `temp/site-builder/collected` 直接作为 `--local-images`（分类感知匹配）。
- **不重复采集**：`--cases` 本身已走 16 步图片采集并产出 `collected/<domain>/`；同一批站点的视觉素材采集（阶段 1.5）**直接复用该目录，禁止再次执行普通采集**。- **阶段 6 acceptance**：校验 `case-library.json` 已生成、图片分类完整、无商品页误入、采集图无 404。

## 合规要求

- 采集仅限**用户明确提供的网址**及 Agent 按种子扩展的相似站；不自动遍历第三方站点。
- 图片仅作测试/占位，**上线前必须替换为自有或授权图片**（交付提示）。
- 不复刻第三方布局/代码/品牌元素；只取图片素材与结构分析参考。

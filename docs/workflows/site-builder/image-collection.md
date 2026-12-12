# 网站视觉素材智能采集（用户指定网址 → 图片素材库）

> 智能建站的**第三种图片来源**（用户规则 v4.8）：用户提供网址 → 自动采集该网站视觉素材，按用途分类输出素材库，供模版装修直连使用。
> 🚨 v5.0 起深度采集（文字 + 图片 + 案例）并入 [domain-collection](./domain-collection.md)；本文件保留图片 16 步细则，新增参数 `--top/--images/--force/--candidates` 见 domain-collection。
> 图片来源优先级：**用户指定网址采集（site）> 本地文件夹（local）> AI 生图（ai）> 无图（skip）**。
> 🚨 仅限**用户明确提供的网址**；图片用于测试/占位，**上线前必须替换为自有或授权图片**。

## 触发条件

- 用户在建站/装修请求中提供了具体网址（一个或多个）。
- 未提供网址 → 走原逻辑（本地文件夹 > AI 生图 > 跳过），本流程不执行。

## 执行脚本

```bash
node scripts/builder/collect-site-images.js \
  --sites="https://a.com,https://b.com" \
  [--out-root=temp/site-builder/collected] \
  [--max-pages=20] [--jobs=6] \
  [--min-width=800] [--min-area=320000] \
  [--qwen-filter] [--resume]
```

| 参数 | 默认 | 说明 |
|------|------|------|
| `--sites` | 必填 | 用户指定网址，逗号分隔（1-N 个） |
| `--out-root` | `temp/site-builder/collected` | 输出根目录（skill 临时目录，打包 zip 自动排除） |
| `--max-pages` | 20 | 每站最多采集页面数（**上限 30**，推荐 20） |
| `--jobs` | 6 | 页面/下载并发数（5-10 合理） |
| `--min-width` | 800 | 图片最小宽度 |
| `--min-area` | 320000 | 或最小面积（800×400） |
| `--qwen-filter` | 关 | 开启 AI 视觉过滤（成本高，仅用于高价值/无法判断的图） |
| `--resume` | 关 | 断点续跑（跳过已完成站点） |

## 执行流程（16 步）

> 🚨 **v5.3 浏览器渲染采集**：默认用 Chrome CDP 加载页面并**多次滚动到底触发懒加载**，从 Network 收集**实际加载的图片**（JS 动态/懒加载 banner 大图也能拿到）；静态 DOM 解析作为补充。**banner 优先**分类（URL 特征/大 width 参数/宽高比 → hero-banner/carousel），产品图判定收紧。参数 `--render=0|1`（默认 1）、`--scrolls=N`（默认 3）。

1. **URL 处理**：每站最多 30 个 URL（推荐 20）；不深挖全站、不无限递归、不抓分页/文章全部。
2. **首页分析**：访问首页 → 提取导航菜单 / footer 链接 / 站内主要链接。
3. **链接筛选**：按 URL 规则 / 页面标题 / 内容 / HTML 结构判断页面类型。
4. **页面评分**：
   - 高优先：首页 +100；About/Company/Factory/Manufacturing +90；Process/Technology +80；Service/Brand +70；Certification/Quality +60
   - 中优先：Blog +50；News/Article +40
   - 排除：Product/Category/Collection/Catalog/Cart/Account 等（-100，不采集）
   - 按评分排序取 20-30 个页面。
5. **页面分类**：
   - `homepage`：首页（banner/hero/轮播/模块图）
   - `custom_page`：company（公司介绍）/ factory（工厂展示）/ process（工艺流程）/ service（服务页面）/ brand（品牌故事）/ other
   - `blog`：blog_cover（封面，首图/hero 区）/ blog_content（正文）/ other（与商城 banner 分开归档）
   - 商品相关页面禁止采集。
6. **图片提取**：`<img>` / `<picture>` / `srcset`（取最大档）/ CSS `background-image` / 懒加载（`data-src`/`lazyload`/`data-original`）/ JS 组件（swiper/carousel/slider）。
7. **PC/Mobile 识别**：picture 标签 / srcset / media query 区分，分别入 `pc/` 与 `mobile/` 子目录。
8. **轮播完整采集**：Swiper 等轮播**全部 slide** 下载（禁止只取第一张），入 `carousel/`。
9. **初步过滤**：
   - URL 过滤：logo/icon/favicon/qr/payment/social/avatar 等
   - 尺寸过滤：width ≥ 800 或 width×height ≥ 800×400；不足删除
   - 格式保留：jpg/jpeg/png/webp/avif；svg/gif 谨慎
10. **上下文分析**：图片位于 banner/hero/swiper/slider/section 且附近有 h1/h2/按钮/营销文字 → banner 类；附近有 price/SKU/cart/buy → 商品类（剔除）。
11. **下载**：异步下载队列（并发控制 / 超时 / 重试 / UA / Referer / 限频 / 错误隔离），单图失败不影响整体。
12. **下载后处理**：
    - 删除透明背景（PNG alpha 大面积透明）
    - 删除大面积纯白背景
    - 删除 logo（文件名 / 比例 / 位置 / 内容特征）
13. **分类整理**：按上述分类写入目录。
14. **数量控制**：每站 50-150 张有效图；优先 hero banner / 首页轮播 / 大背景 → 工厂/工艺/企业展示 → 博客封面；去重/相似/低质量删除。
15. **AI 模型策略**：规则优先（URL → 尺寸 → 上下文 → 属性 → 预览）；宿主图片理解能力仅用于高价值或无法判断的图。宿主无原生能力时才可使用已配置的外部视觉适配器，默认关闭。
16. **输出**：`pages.json` / `image_catalog.json` / `task_status.json` / `report.html` / `error.log`；`task_status.json` 支持中断继续执行。

## 输出目录结构

```
temp/site-builder/collected/<domain>/
├── images/
│   ├── homepage/         首页 hero/大图
│   ├── hero-banner/      banner/hero/swiper/slider 大横幅
│   ├── carousel/         轮播图（完整 slide）
│   ├── section-banner/   普通 section 配图
│   ├── custom_page/
│   │   ├── company/  factory/  process/  service/  brand/  other/
│   ├── blog_cover/      博客文章封面（首图/hero 区）
│   ├── blog_content/     博客正文图
│   └── pc/  mobile/      设备子层（与上述分类并列）
├── rejected/             过滤掉的图（保留审计，位于 images 之外，不参与装修匹配）
├── pages.json            采集页面列表 + 类型 + 评分
├── image_catalog.json    图片分类/尺寸/来源/删除原因
├── task_status.json      断点续跑状态
└── report.html           可读报告
```

## 与智能建站装修的衔接（目录直连）

> ⚠️ **时序**：采集必须**早于阶段 3 framework**（assets-plan 的 `--site-dir` 依赖 `collected/`）；深度采集在阶段 1.8 执行（1.5 发现 → 1.7 确认 → 1.8 采集），同一批站点不重复执行普通采集。`--cases` 已含图片采集。

采集输出目录**直接**作为装修图片来源，无需中转：

```bash
# 方式一：智能建站全流程（theme-new 自动装修）
node scripts/theme/theme-new.js --product="..." --local-images="temp/site-builder/collected" ...

# 方式二：仅补图
node scripts/theme/decorate-images.js <theme_id> --confirm --local-images="temp/site-builder/collected" --product="..."
```

- `decorate-images.js` 本地图扫描**已支持递归子文件夹**（`walk` 递归），自动命中 `homepage/`、`hero-banner/`、`carousel/` 等分类目录。
- `site-assets.js`（图片来源规划）已升级为递归扫描并支持 `--site-dir`，优先级 site > local > ai > skip。

## 合规要求

- 仅限**用户明确提供的网址**；不自动搜索/遍历第三方站点。
- 采集图片仅作测试/占位，**上线前必须替换为自有或授权图片**（交付提示）。
- 不复刻第三方布局/代码/品牌元素，只取图片素材。

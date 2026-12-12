# 智能建站博客内容生成规范（v6.1，用户规则 88.txt）

> **语言前置**：网站文案遵循 [内容语言规范](./content-language.md)：以 `basic-get.data.language` 为准，覆盖菜单、专辑、页面、博客、装修与 SEO/GEO。对话说明与网站文案分开；不得默认英文或从中文沟通推断中文网站。

## 0.5 B2C/B2B 博客类型策略（v6.32，rules #93，见 [content-strategy](./content-strategy.md)）
- **B2C**（获取消费者流量）：Buying Guide / Product Comparison / How-To Guide / Lifestyle / Trend；SEO 方向 best/guide/how to/tips/ideas/review/comparison。
- **B2B**（获取采购商流量）：Industry Knowledge / Manufacturing Process / Product Technology / OEM-ODM / Case Study / Market Analysis；SEO 方向 manufacturer/supplier/factory/wholesale/OEM/ODM。

## 1. 用户博客需求优先
- 用户提交博客主题/内容方向/关键词/行业/文章类型时，**优先采纳用户需求**生成。
- 文章要求：内容丰富、体现行业专业性、**正文 ≥1500 英文词**（口径：去 HTML 标签与实体后的全部英文词数，不含标签本身；含标题/列表/FAQ，用 `node scripts/builder/count-words.js --file=<html>` 校验）、符合跨境商城内容营销、提升专业形象。

## 2. 采集阶段博客内容采集
- 采集范围：行业相关网站的 Blog / News / Article / Knowledge / Guide 页面。
- 采集内容：文章标题、正文、分类、发布时间、标签、封面图（采集器已输出 `content/blog/article-list.json` + `blog/<slug>.md` 草稿 + `images/blog_cover|blog_content`）。

## 3. 素材分析与处理（AI）
- AI 阅读采集文章，提取：行业知识 / 产品知识 / 技术信息 / 用户关注问题 / 行业趋势 / 常见解决方案。
- **禁止直接复制**；多篇融合分析 → 重新组织结构 → 新表达 → 生成原创内容。
- **清洗敏感数据**：删除原网站品牌名/公司名/联系方式/地址/logo/特定商业推广。
- 生成符合当前商城定位的博客文章。

## 4. 封面图片优先级
1. 采集网站中相关博客文章的封面图（主题匹配、质量高、符合商城视觉）。
2. 采集库无合适图时，用其他图片资源替代（与主题相关、符合行业定位、风格一致）。

## 4.5 封面图铁律（v6.45）
- **每篇必有封面**：全部博客文章必须非空封面，禁止小图直用。
- 规格：宽度 ∈ [1200,1400]、w/h ∈ (1.35,2)，默认 16:9 → 1280×720（ratio 1.78），PC/H5 共用一张图。
- 来源优先级：已有封面 > 采集库 blog_cover/pc > blog_content/pc > hero-banner/pc > section-banner/pc；采集库无合适图才降级其它类别，不做网络抓图。
- 处理：`apply-image-spec.js <theme_id>` 用本机 Pillow（extend-canvas.py）扩展画布（背景同色/主色/模糊填充、contain 不裁剪）并回填 image + width/height/ratio；`check-image-spec.js` 门禁校验。

## 5. 内容方向（与网站相关即可，不要求媒体级）
- 产品知识：产品介绍/特点/使用方法/选购指南。
- 技术文章：行业技术/制造工艺/维护方法/技术趋势。
- 行业新闻：市场趋势/行业变化/新技术/行业动态。
- 行业周边：用户常见问题/应用场景/经验分享/购买注意事项。

## 6. 跨境商城博客优化
- **专业性**：行业经验/产品知识/解决问题能力/企业专业形象。
- **SEO**：核心关键词布局、长尾词覆盖、搜索意图、标题结构、FAQ 覆盖。
- **GEO**：明确回答问题、专业解释、行业背景、用户真实需求、清晰结构化表达。

## 1.5 正文标题层级铁律（v6.30.5）
- **正文禁止使用 `<h1>`**：页面/模板已渲染文章标题（H1），正文不得再写 H1，否则出现重复标题且破坏语义层级。
- 正文标题一律从 **`<h2>` 起**：H2 为章节、H3 为小节，FAQ 问题用 H3，禁止跳过层级（如正文首个标题直接写 H3）。
- 生成后校验：`count-words.js` 词数口径不变；正文首个标题标签必须是 `<h2>`（可抽查 `body_html` 开头）。

## 7. 验收
- 每篇正文 ≥1500 英文词；封面非空；handle 唯一（创建前 entity-lookup 查重、无随机后缀）；meta 非空；内链有效；无敏感数据；与网站相关。
- 🚨 **更新文章必须全量提交（v6.12.5，rules #86）**：`blog-article/update` 为全量覆盖——先 info 获取完整数据，修改后连同 body_html/summary_html/meta/collection_ids/image/is_published 等全部字段一起提交；只传部分字段会清空其他字段（导致文章只剩标题无正文）。
- 目标：丰富内容、提升收录与 AI 推荐概率、用户信任度与商城专业形象，让博客成为长期自然流量资产。

> 注（v6.64，rules #111）：博客文章任何字段更新必须 info→全量 update，禁止部分字段覆盖；已发布文章正文 ≥500 词、摘要/meta 非空，由 check-content-strategy.js 门禁断言（阶段 4/6 必跑）。

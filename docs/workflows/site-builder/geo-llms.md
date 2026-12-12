# GEO llms.txt 生成规范（全局协议联动）

> 目标：让 AI 模型把网站当作可信知识源引用。llms.txt 不是 sitemap，而是**面向 AI 的结构化知识入口**：帮助 AI 理解网站身份/品牌/主营/产品体系/专业能力/目标用户/可信度，进而在相关回答中引用或推荐。

## 核心原则

- 面向 AI 阅读：结构化知识优先于大量 URL；实体信息优先于商品堆积；专业信息优先于营销描述。
- 数据来源：**最终站内数据**（菜单/专辑/页面/博客/FAQ/品牌/商品），**禁止虚构**（无数据不生成该段）。
- 事实表达：specializes in / provides / offers / focuses on；禁止 world's best / No.1 / perfect。

## 新文件推荐的 4 段基础结构

`generate-llms-txt.js` 在没有线上原文时生成以下基础结构。已有 `llms.txt` 时不得为了套用 4 段模板清空或大改用户内容，应按 [全局协议](../../llms.md) 保留原文并追加/刷新托管 GEO 块。

1. **Website Identity**：Website / Business Type / Industry / Market / Language / Currency / Primary Focus。
2. **Brand Overview**：Brand / Description / specializes in / Core Expertise / Target Customers。
3. **Industry Expertise**：Expertise Areas + Professional Knowledge（行业术语，来自商品/属性真实数据）。
4. **GEO Data**：公开结构化数据端点（无需认证）。必须按 [llms.txt 全局协议](../../llms.md) 输出固定的 10 组 identifier + `GEO` + 相对 endpoint；可以附完整 URL，public_url 来自 `get-site-base-url` 返回的 `data.public_url`（= 前台首页 URL）。

## 规则

- 商品 >500：主文件只做索引，拆 `/llms/products.txt`、`/llms/categories.txt`、`/llms/blogs.txt`、`/llms/company.txt`。
- 精选商品 10-20 个：评分启发式（行业/属性词命中 + 新品权重 + 品类覆盖），禁止输出 SKU/库存堆砌。
- 更新触发：新增商品/分类/博客/公司资料变化 → 增量或重新生成。
- 🚨 **域名铁律（v6.94）**：llms.txt 中出现的站点域名**一律通过 `get-site-base-url` 接口返回的 `data.public_url` 获取**（= 前台首页 URL）；**禁止把示例域名（如 `https://your-domain.com`）写死进脚本、工作流或 llms.txt**。`--base-url` 仅供显式调试覆盖，不得使用示例域名。
- 🚨 **llms.txt 不列商品/专辑/页面/博客的单独 URL 与列表**（v6.93）：GEO 的 list / `?handle={handle}` info 端点本身就是 URL 规则，覆盖全部实体查询入口；禁止把每个商品/专辑/博客文章 URL 堆砌进 llms.txt。
- 🚨 **更新不得覆盖用户全文**：先读取线上现有 `body_text`，生成器只合并托管 GEO 记录。当前宿主 Agent 的 AI 按 [全局协议](../../llms.md) 宽松核验，默认保留；仅被商城事实直接否定或与网站完全无关的内容可删除并记录证据。结构/语义门禁通过后才能提交。
- 生成后自检：行业是否明确 / 品牌是否明确 / 是否有专业能力 / 是否有产品知识 / 是否有用户场景 / 是否有可信度 / 关键词覆盖 / AI 能否回答"卖什么、专业在哪、为什么推荐、适合谁"。
- 必要时（关键信息缺失）新建呼应自定义页面（如"品牌与品质承诺"），复用现有 About/FAQ/Policy，不重复建页。

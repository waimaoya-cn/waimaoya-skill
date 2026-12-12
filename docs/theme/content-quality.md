# 装修内容质量规范（Content Quality）v6.102

> 适用：**模版装修 / 自定义页面内容装修 / 商品描述内容装修**。任何装修文案生成前必须先走本流程；生成后必须做质量自检，未达标重新优化。目标：从「AI 模板填充」升级为「企业官网策划 + 内容生成」。

## 一、核心原则（铁律）

- 禁止生成通用占位文案（generic website filler text）——例如 "We provide high quality products and excellent service."。
- 每个模块必须有明确的商业目的（module_goal）。
- 每张卡片必须回答**不同的买家问题**（target_customer_question）。
- 每段描述必须提供有用信息（材料/工艺/参数/流程/交付/质量），不是装饰性文字。
- 内容写给真实买家，不写给装修。
- 同一页面内禁止重复：标题相似 / 描述相似 / 句式重复 / 营销词重复，同 section 卡片相似度 >70% 必须重写。
- 事实优先于营销词；无依据的夸大（world leading / best / No.1 / ISO 未经确认）一律禁止。

## 二、8 阶段生成流程

```
Stage 0 获取店铺上下文（shop_context）
  ↓
Stage 1 商业模式分析（B2B Factory / B2B Wholesale / DTC Brand / Retail）
  ↓
Stage 2 页面策略规划（按商业模式选模块结构）
  ↓
Stage 3 模块角色定义（module_name / module_goal / customer_question / content_angle / required_information）
  ↓
Stage 4 模块内容生成（按最低长度 + 事实驱动 + 差异化角度）
  ↓
Stage 5 行业匹配检查（内容体现行业真实工艺/参数/应用）
  ↓
Stage 6 内容去重检查（同页 >70% 相似 → 重写）
  ↓
Stage 7 内容评分与优化（<80 分 → 自动重写薄弱模块）
  ↓
Stage 8 结构化 JSON → 填充卡片（内部先出 JSON，再落 Liquid / description_json）
```

### Stage 0：获取店铺上下文（禁止无上下文直接生成）

```json
{
  "shop_type": "B2B/B2C",
  "business_model": "Manufacturer / Wholesale Supplier / Brand Owner / Retailer",
  "industry": "如 Forging",
  "product_category": "如 custom steel forgings",
  "target_customer": "Importers / Distributors / End Consumers",
  "selling_region": "Global / US-EU / ...",
  "brand_position": "一句话定位",
  "customer_goal": "Get Inquiry / Build Trust / Increase Conversion"
}
```

数据来源：`base/init`（shop_type）、`system-setting/basic-get`（site_name/language）、用户 brief、店铺商品/专辑数据。信息缺失时按「行业通用能力 + 明显占位」处理，不编造。

### Stage 1：商业模式策略

| 模式 | 页面目标 | 核心模块 | 内容风格 | 买家问题 | 禁用内容 |
|------|---------|---------|---------|---------|---------|
| B2B Factory | 建立信任 / 展示制造能力 / 获取询盘 | 工厂能力、生产流程、质量控制、OEM 服务、认证、应用领域 | 专业、技术、可信、基于事实 | Who are you? Can you manufacture my product? Production ability? How do you control quality? Customization? | Amazing products / Best supplier / Excellent service |
| B2B Wholesale | 展示供应优势 / 促成批量订单 | 产品线、MOQ、批发利益、供应稳定、物流、贴牌 | 供应能力、批量、稳定交付 | Can you supply large quantities? Stable delivery? Wholesale support? | 空泛品牌词 |
| DTC Brand | 建立品牌 / 提升转化 | 品牌故事、产品利益、生活方式、评价、体验 | 情感、生活方式、利益导向 | Why buy? What's in it for me? | 工厂参数堆砌 |
| Retail Store | 提升发现 / 转化 | 热销、促销、分类、利益、评价 | 促销、利益 | What's on offer? | 无 |

### Stage 2：页面策略（按商业模式动态选模块）

- B2B Factory 首页推荐：Hero → 产品分类 → 工厂能力 → 制造流程 → 质量控制 → OEM 服务 → 应用领域 → 认证 → 询盘 CTA。
- DTC 首页推荐：Hero → 热销 → 品牌故事 → 产品利益 → 评价 → 生活方式 → 订阅。
- 商品描述：价值钩子 → 功能/参数 → 信任 → 行动（FAQ/规格）。

### Stage 3：模块角色定义（每个模块先定义再写）

```json
{
  "module_type": "feature-card",
  "module_goal": "帮助买家理解我们的制造能力",
  "target_customer_question": "你们能生产我的产品吗？",
  "content_angle": "生产能力 / 材料 / 定制 / 质量 中的一种",
  "required_information": ["工艺", "材料", "应用", "质量手段", "买家价值"]
}
```

同一 section 内多张卡片必须使用**不同 content_angle**（例：能力 / 材料 / 定制 / 质量 / 交付 / 支持），禁止多卡同义表达。

### Stage 4：内容生成与最低长度

| 模块 | 最低长度 | 必须包含 |
|------|---------|---------|
| Hero | 标题 5-10 词，描述 30-60 词 | 定位 / 主营 / 核心优势 / 客户价值 / CTA |
| About | ≥150 词 | 公司身份 / 能力 / 经验 / 客户价值 |
| Feature/Card | 标题 3-8 词，描述 40-80 词 | 特性 + 证据 + 客户价值 |
| FAQ | 问题一句，回答 25-45 词 | 直接答案 + 依据 |
| 产品介绍 | 150-300 词 | 材料 / 工艺 / 应用 / 卖点 / 场景 |
| Testimonial | 标题 + 2-3 句 | 明确标注占位，待真实客户评价 |

**与示例长度一致（v6.103，rules #110）**：默认装修模式下，每个文字字段长度应落在示例模版同字段字长的 **0.5x~2.0x** 区间（过短/过长都会破坏版面）；示例未配置的文字字段不得新增；示例已配置的文字必须更换。由 `check-text-parity.js` 硬门禁校验。

**营销词限制**：禁止高频使用 high quality / best / excellent / professional / leading / top / premium / amazing（除非有事实支撑）；优先行业事实词（锻造示例：forged steel structure / OEM customization / precision manufacturing / large volume production / factory direct supply / heat treatment / dimensional inspection）。单卡无事实支撑的营销词 ≤1 个。

**事实驱动**：事实来源 = 公司资料 / 商品数据 / 工厂数据 / 认证数据 / 用户 brief。**未确认的事实（年限/面积/认证/客户名/产能）一律不写**，改为行业通用能力与流程描述；占位内容（电话/邮箱/地址/评价）用明显占位（`+86 000 0000 0000`、`customer@example.com`、`待补充真实客户评价`）。

### Stage 5-7：检查与优化

- 行业匹配：内容是否体现行业真实工艺/参数/应用（锻造：closed-die/open-die、heat treatment、CNC、material grades）。
- 去重：同 section 卡片相似度 >70%（标题/描述/句式/营销词）→ 重写；标题首句不得雷同。
- 评分：内容深度 30 / 商业价值 20 / 独特性 20 / 行业匹配 20 / 自然语言 10；**总分 <80 → 自动重写薄弱模块**。

### Stage 8：输出

内部先产出结构化 JSON（page_strategy / modules[] with quality_score / validation），再落 `description_json` / `home.json` 字段；`text` 用店铺默认语言，`lang_params: {}`。

## 三、落地位置

- 模版装修：`docs/theme.md` §5.7（填充文案）→ 先定义模块角色再写文案，长度/去重/评分达标。
- 自定义页面：`docs/page/workflow-page-diy.md` Step 3b-0（卡片分配）与 Step 4（文字填充）。
- 商品描述：`docs/products/workflow-product-diy.md` Step 3b-0 与 Step 4b（文字填充）。
- 铁律：`docs/theme/rules.md` #109。

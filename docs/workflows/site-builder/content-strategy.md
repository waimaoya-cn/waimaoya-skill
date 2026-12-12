# 内容策略：B2C / B2B 与实际业务分流

自定义页面按 [custom-pages](./custom-pages.md) 动态计算；问题研究与首页配额见 [buyer-questions](./buyer-questions.md)，写作遵循 [GEO 结构与真人采购语言](./human-centered-geo-writing.md)，视觉见 [visual-pages](./visual-pages.md)，GMC 见 [gmc-readiness](./gmc-readiness.md)。不固定 B2C 8 页/B2B 7 页，不以英文页面名匹配来判断业务完整性。

## 判断依据

读取真实 shopType（10/20）、网站默认语言、商品范围、目标市场、实际交易路径与经营角色。网站语言遵循 [content-language](./content-language.md)。B2B 默认询盘，B2C 默认零售，但实际混合交易需要逐项记录；不因选中 B2B 模板就声明制造商/OEM/自有工厂。

| 维度 | B2C | B2B |
|---|---|---|
| 受众与行动 | 个人消费者选择与购买 | 企业采购选型、询价、样品/合作 |
| 首页主线 | 品类/商品发现、场景、品牌与购买顾虑 | 产品/应用发现、真实供应能力、采购疑问与 RFQ |
| 页面内容 | 公司、联系、配送退换、隐私条款与商品使用支持 | 公司、联系、采购/交付支持；制造/质检/定制/证书按真实证据增加 |
| 信任 | 真实身份、服务规则、产品细节与有来源的评价 | 经营角色、可验证资质、检验/样品/项目事实；贸易商按实际角色表述 |
| GMC | 默认规划网站内容准备，缺资料列待办 | 纯询盘不宣称可做 Shopping；有真实直接购买路径时再评估 |

具体页面可以合并相关主题，独立退货页等需要清晰入口的内容按 GMC 规范处理。隐私也适用于收集询盘的 B2B；B2B 不套 B2C 配送页，但实际交付/索赔条款不能因为标题含 shipping/returns 被禁止。已有合理页面优先核查复用，Contact 使用系统 /contacts。Warranty 依据真实提供的保修服务，不由行业自动生成承诺。

博客方向仍按以下参考选用；“制造/案例/定制”类选题只在具备对应事实时描述本店，否则明确为行业指南，不借文章虚构能力。

## 四、B2C 博客策略

- **目标**：获取消费者搜索流量（如何选择/哪个好/推荐/使用方法/购买指南）。
- **文章类型（5 类）**：
  1. Buying Guide（How to Choose the Right Product / Complete Buying Guide）
  2. Product Comparison（A vs B / Different Types Explained）
  3. How-To Guide（How to Install / Use / Maintain）
  4. Lifestyle Content（Home Decoration Ideas / Outdoor Living Ideas）
  5. Trend Content（2026 Design Trends / Latest Product Trends）
- **SEO 方向**：best / guide / how to / tips / ideas / review / comparison。

## 五、B2B 博客策略

- **目标**：获取采购商搜索流量（manufacturer/supplier/factory/wholesale/OEM/ODM）。
- **文章类型（6 类）**：
  1. Industry Knowledge（Complete Guide to Product Manufacturing / Industry Development Trends）
  2. Manufacturing Process（原材料/生产步骤/工艺/品控）
  3. Product Technology（Advantages of Forged Steel Products / Why Choose Our Manufacturing Process）
  4. OEM / ODM Articles（How OEM Manufacturing Works / Benefits of Custom Production）
  5. Case Study（客户需求/解决方案/合作过程/项目成果）
  6. Market Analysis（行业变化/产品趋势/全球市场）
- **SEO 方向**：manufacturer / supplier / factory / wholesale / OEM / ODM。

## 六、通用铁律（与 custom-pages.md / blog-content.md 一致）

- 自定义页面按问题/信息覆盖与逐页设计验收，不设统一词数；博客长度按 blog-content.md。非英文按网站语言处理，系统联系页按真实联系任务验收。handle 创建前查重、禁止随机后缀。
- 买家问题池只用于研究、去重和覆盖回查，不直接作为文章大纲。页面先按真人采购旅程设计 reader_goal/voice_brief/content_flow，再自然承载问题；GEO 强在语义结构、事实与内链，公开语言不写成关键词堆砌、连续 FAQ 或 AI 模板文。
- 采集内容必须 AI 清洗（删除品牌/公司/联系方式/地址/认证等私有商业信息）后重构原创，禁止复制。
- 禁止虚构公司/地址/认证/服务能力/规模/客户（用户提供才写）。
- 页面/博客必须与店铺类型策略匹配（验收运行 `node scripts/builder/check-content-strategy.js <theme_id>`）。

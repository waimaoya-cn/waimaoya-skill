# 阶段 1：初始数据整理（B2C / B2B）
> 必读（v6.53）：本阶段只需读本节必读段落 + `preflight --stage` 输出的 keypoints；禁止通读无关文档（rules #102）。

## 数据获取

### 1. 站点数据（skill API 自动获取）

```bash
node scripts/builder/collect-site-data.js [--sample-size=200]   # 默认全量采集全部商品；--product-limit=N 仅作显式降级（开发调试，正式建站会被门禁拦截）
```

产物 `temp/site-builder/site-data.json`：

| 数据 | 来源接口 | 用途 |
|------|---------|------|
| 店铺信息（shop_type/shop_name/语言/货币/时区/主题标识/插件列表/**云存储状态**） | `base/init` + `system-setting/basic-get` + `addons-cloudstorage/get` | 类型分流、语言、模版方向、云存储前置检查 |
| 首页 SEO（seo_title/seo_description/seo_keywords） | `addons-siteseo/get` | 网站初始定位与关键词基线 |
| 商品数据（id/title/vendor/价格/所属专辑） | `product/list` | 专辑规划、菜单商品、商品样本 |
| 商品专辑（id/title/handle/type） | `product-collection/list` | 专辑规划、菜单挂载 |
| 菜单数据（menu + items：name/url_type/object_id/level） | `menu/list` | 菜单结构分析 |
| 自定义页面（id/title/handle/template_type） | `page/list` | 页面规划与菜单挂载 |
| 品牌资产（logo/favicon/品牌色/品牌名） | `base/init` + `theme/get-shop-theme-list` + 用户对话 | 装修与文案的品牌一致性 |
| 系统页面检查（404/搜索/购物车/结账/订单查询） | 对应模块接口或前台 URL 抽查 | 转化链路完整性提示 |

### 2. 用户提交的数据

对话中用户给出的信息：**行业方向**（如“无人机商城”）、**网站特点**（风格/目标市场/卖点）、以及任何指定约束。这些信息优先于搜索数据。**九维画像**（结构化到 plan.md 与 profile.json）：行业 / 主营产品 / 目标市场 / 销售国家 / 客户类型 / 品牌定位 / 产品特点 / 目标客户 / 核心卖点。

## 环境检查（云存储前置，v6.4）

- 建站最开始检查店铺类型与云存储：云存储插件存在且为**本地/未配置云引擎**（storage_type=2 + engine=local 或空）时，**最前面着重提示用户配置云存储**（推荐 Cloudflare R2/S3，存储宜最开始配置，后续迁移麻烦）。
- 用户坚持本地存储 → 记录 plan.md（storage=local，用户确认）并继续；托管存储（storage_type=1）无需配置；插件不存在 → 跳过（rules #75）。
- **商品总数与全量处理（rules #105）**：向用户报告的商品数必须是接口真实 `total`（site-data.json 记录 `productTotal`），禁止用截断数；采集默认全量（分页至 total 并按 id 去重），tag / 专辑 / 附加属性处理覆盖全部商品；商品数 **>5000** 时提示“商品数量非常多，加 tag / 加入专辑 / 附加属性等操作耗时较长”；`check-product-coverage.js` 门禁强制基线完整（阶段 2b/4 与发布必跑）。

## 数据处理

0. **站点分析模型（site-model.json）**：AI 首轮分析产出行业模型 / 商业模式（B2C/B2B 自动判断）/ 客户群体 / 网站目标 + 商品属性体系 / 分类维度 / tag 建议 / SEO 策略，写入 `temp/site-builder/site-model.json`，后续所有阶段复用（见 [架构](./architecture.md)）。
1. 运行关键词提取：
```bash
node scripts/builder/generate-keywords.js --brief="<用户行业/特点描述>" --profile-file=temp/site-builder/profile.json
# profile.json 为九维画像（AI 写入，规避 shell 引号问题）；输出含五类长尾 longtailByType / searchQueries / excludeSites
# 输出 temp/site-builder/keywords.json：industry + keywords(≤40) + sampleProducts(≤200，来自随机抽检样本)
```
2. 归纳初始数据：行业定位、目标市场（B2C/B2B）、商品分布、现有专辑/菜单/页面覆盖情况。
3. **随机抽检 200+ 个分析样本**（`collect-site-data.js` 生成 `sampleProducts`，默认 200，`--sample-size=N` 可配）：仅用于关键词/行业分析，**不代替全量处理**；generate-keywords.js 只读该随机样本。
4. 确认语言：读取 `basic-get.data.language`，保存默认语言及来源/时间，供所有生成任务使用；不得静默回退英文。完整覆盖与检查见 [内容语言规范](./content-language.md)，多语言扩展见 [多语言](../../language.md)。
5. **归纳站点画像**：明确 ① 目标受众（B2C：人群/场景；B2B：行业/采购角色）② 目标市场（国家/地区）③ 价格带（对比现有商品价格区间）④ 核心卖点（供应链/质量/服务/认证）。写入 `temp/site-builder/plan.md` 开头。
6. **输出商品数据缺口清单**：对照商品列表标记缺描述 / 缺 SEO meta / 缺图片的商品 id 清单（后续阶段按需补齐；缺图商品进入图片来源规划）。
7. **图片来源能力检测**：确认本地图文件夹是否存在、AI 生图是否已配置（`config/image-ai-config.json` + 外部密钥）；**用户提供网址时先执行采集链路 1.5→1.7→1.8**（域名发现→采集计划确认→深度采集，见 [domain-collection](./domain-collection.md)，必须先于 framework 完成，assets-plan 依赖 `collected/`）；运行 `node scripts/builder/site-assets.js [--site-dir="temp/site-builder/collected"] [--local-dir="<本地图文件夹>"] [--ai=0|1]` 生成**现有对象**的基线 assets-plan。**完整规划（含阶段 3 新增专辑/页面）在 [framework](./framework.md) 阶段用 `--plan` 重新生成**；图片来源优先级：**用户指定网址采集（site）> 本地图（local）> AI 生图（ai）> 无图（skip）**，skip 项在方案与验收中标注"缺图"。
8. **AI 动态决策原则**：tag 池、专辑划分维度、关键词/长尾词表、页面类型等**由 AI 按当前行业动态分析并回复**（写入 tag-plan-draft.json / profile.json / research-raw.json 等中间文件），脚本只做机械执行（校验/唯一性/建 tag/关联/保存）；skill 内置词表仅为低置信兜底，禁止照搬行业示例。
9. **数据质量标记**：标记乱码标题、空字段、疑似重复页面/专辑/商品、测试数据（标题/handle 含 "test"/"测试"/日期戳等）；写入 plan.md「建议清理（默认不删）」清单，供方案预览展示。
10. **热销/重点商品识别**：无销量数据时用代理指标（价格带代表性、专辑归属、标题完整度、vendor 品牌）选出 8~12 个重点商品，优先进首页可触达的专辑与菜单；有销量/浏览数据时以其为准。
11. **品牌资产收集**：logo / favicon / 品牌色 / 品牌名 / 品牌故事（来自用户对话、店铺信息、现有主题配置），供装修与文案统一。
12. **系统页面检查**：404 / 搜索 / 购物车 / 结账 / 订单查询等系统页可用性（只提示，不修改）。
13. **可选插件缺失降级**：采集与执行中，仅"只读数据源 / 非必要增强"因插件未开通报 10000014（如 siteseo / sitemap / scripttag / blog / language / notice）时，记录缺口并继续核心建站，方案中明确标注对应功能不可用，**不静默替代**；写操作 / 必要操作遇 10000014 仍严格遵循铁律立即停止。
14. **网站系统配置基线**：读取 `system-setting/basic-get`（site_name / site_logo / site_ico / site_email / language / timezone / currency）与店铺现有 logo/favicon，写入 plan.md「网站系统配置」节；必填项（site_name / site_logo / site_email）缺失或待确认时在方案预览标注缺口，**默认继承现有值、不中断**（执行规则见 [网站数据设置工作流](../../workflow-shop-data-settings.md)）。

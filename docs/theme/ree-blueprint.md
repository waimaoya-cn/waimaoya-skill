# Theme Blueprint（蓝图层）

> 对应 workflow-ree 的 Step 5-6，是 **Design Interpretation Layer** 的核心产物。
> DOM 是视觉切片，Liquid Theme 是语义组件——中间的语义转换由本层完成，**生成器不做语义猜测**。
> 🎯 **1:1 是蓝图默认契约（fidelity_goal=1:1）**：蓝图阶段就要以复刻网站 1:1 为终极目标——每个区块必须有视觉证据 + 视觉规格 + 验收点，评审确认"像不像"后才 approved。

## 1. 作用与硬门禁

- **fidelity_goal（meta，必填）**：`1:1`（默认，逐区块视觉对齐为验收线）/ `approximate`（整体近似，偏差清单一次性批准）/ `style`（只取风格）。只有用户明确要求才降级，1:1 下任何近似必须逐区块批准。
- **visual_spec（每区块，必填）**：该区块的视觉保真契约——layout/style/assets/behavior/acceptance；approximate 还需 accepted_deviation。
- **evidence（每区块）**：原站截图/selector 引用，评审与验收回溯对照。

- 蓝图把"目标站每个区块 → waimaoya section 语义"显式化，供 AI 自检 + 用户/架构师复核。
- 状态机：`draft → reviewed → approved`。**生成器只在 approved 状态执行**（`ree-blueprint-check.js --require-approved` 拦截）。
- 蓝图即交付清单：生成结果必须与蓝图逐条一致。

## 2. 文件与工具

- Schema 定义：`docs/theme/theme-blueprint-schema.json`（字段规范）
- 校验器：`node scripts/theme/ree-blueprint-check.js <blueprint.json> [--require-approved]`
- 分类依据：`docs/theme/section-taxonomy.json`（type 合法性）
- 语义词典：`docs/theme/pattern-library.md`（purpose → 推荐 section 配方）

## 3. 蓝图结构

```json
{
  "meta": {
    "source_url": "https://www.example.com/",
    "site_type": "b2c",
    "classification": { "percentages": { "b2c": 72, "brand": 21, "b2b": 7 }, "dominant": "b2c", "hybrid": ["brand"] },
    "target_theme": "new_default_theme",
    "design_system_ref": "temp/ree/design-bluetti.json",
    "status": "approved"
  },
  "pages": {
    "homepage": {
      "sections": [
        {
          "id": "hero-1",
          "type": "slider",
          "purpose": "brand_introduction",
          "source": { "selector": ".hero-banner", "index": 0 },
          "content_map": {
            "title": { "from": ".hero-banner h1", "mode": "auto" },
            "image": { "from": ".hero-banner img", "mode": "download" },
            "button_label": { "mode": "manual", "note": "源站无按钮，需人工补充" }
          },
          "config": { "height": "large", "scheme": "dark", "dots": "light" }
        }
      ]
    }
  }
}
```

## 3.5 visual_spec 示例（BLUETTI Most Popular，fidelity_goal=1:1）

```json
{
  "id": "most-popular-1",
  "type": "custom-content",
  "fidelity": "custom_required",
  "purpose": "product_showcase",
  "source": { "selector": ".most-popular", "index": 0 },
  "evidence": "evidence/homepage/most-popular.png",
  "dev_spec": "sections/custom-content（Tab 胶囊 + 营销卡 HTML/CSS，见 component-development.md）",
  "visual_spec": {
    "layout": "Tab 胶囊 4 个（Home Battery Backup/Portable Power Station/Solar Generators/Alternator Charger）+ 3 张营销卡（暖色渐变底、$100 OFF 徽章、品名→卖点→参数行→产品图→价格+Learn more/Buy）",
    "style": "激活 Tab 蓝底白字；徽章绿底白字；卡片圆角 16、米色渐变底",
    "assets": "Elite 300/Apex 300/Elite 400 产品渲染图（透明底统一风格）",
    "behavior": "Tab 点击切换卡片组",
    "acceptance": [
      "Tab 数量与文字与原站一致，激活态样式正确",
      "3 张卡结构（徽章/卖点/参数/价格/双 CTA）与原站一致",
      "产品图对应正确且风格统一",
      "Tab 切换可交互（QA 层4 断言）",
      "文字对比度 WCAG ≥4.5:1"
    ]
  },
  "interaction": ["tab_switch"],
  "content_map": { "heading": { "mode": "value", "value": "Most Popular" } },
  "config": { "padding_top": 60, "padding_bottom": 60 }
}
```

> 评审时出示：原站截图 + 上述 visual_spec + fidelity=custom_required（现有 featured-collection 无法做到 Tab/徽章/双 CTA）→ 用户确认后 approved。

## 4. 字段规范

| 字段 | 说明 |
|---|---|
| `meta.site_type` | 分类主导类型（b2c/b2b/brand/content/marketplace/saas/hybrid） |
| `meta.target_theme` | b2b 主导 → `new_default_theme_b2b`，其余 → `new_default_theme`（评审可切换） |
| `meta.status` | draft → reviewed → approved，approved 前不可生成 |
| `meta.fidelity_goal` | **必填**：1:1（默认）/ approximate / style；1:1 是蓝图阶段的终极目标声明 |
| `sections[].id` | 唯一实例 key（如 hero-1、product-showcase-2） |
| `sections[].type` | waimaoya section 类型（校验于 section-taxonomy）；无对应时 `__new__`（走 component-development.md 新开发） |
| `sections[].fidelity` | **必填**：match（现成 section 视觉 1:1）/ approximate（允许偏差，须写 accepted_deviation）/ custom_required（现有 section 无法 1:1 → 必须 __new__ 或 custom-content） |
| `sections[].visual_spec` | **必填（1:1 契约核心）**：layout（原站布局结构）/ style / assets / behavior / acceptance（1:1 验收点清单，QA 逐项打勾）；approximate 必须含 accepted_deviation（可接受偏差清单，评审给用户看） |
| `sections[].evidence` | 原站截图/selector 引用，评审与验收回溯对照 |
| `sections[].deviation_note` | approximate 时说明允许偏差；custom_required 时说明为什么必须新建 |
| `sections[].dev_spec` | type=__new__ 必填：新卡片文件/设计描述（见 component-development.md） |
| `sections[].interaction` | 该区块必须保留的动效/交互（carousel_drag / carousel_autoplay / header_collapse / scroll_reveal / hover_effect / mega_menu / countdown / tab_switch / sticky），QA 层4 逐项验证 |
| `sections[].purpose` | 受控枚举（brand_introduction / product_showcase / collection_navigation / conversion / trust / education / comparison / social_proof / faq / newsletter / contact / business_capability / certification / project_case / footer_navigation / story / lifestyle / content） |
| `sections[].source` | 源站 DOM 定位（selector + index），保证可追溯 |
| `sections[].content_map` | 源内容→waimaoya 字段映射；`mode`：auto（自动提取）/ download（下载图片）/ manual（人工，未填 from 则生成跳过并告警，**不猜测**） |
| `sections[].config` | 非内容配置（height/scheme/dots/items_per_row…），生成器直写 settings |

## 5. 编写流程（Step 5-6）

1. 基于 `ree-analyze.js` 输出的 components/design/images + 原站逐区块截图，AI 逐区块语义解读：
   - 这是什么（hero/商品区/图文/对比/FAQ/页脚…）
   - 目的（转化/信任/教育/品牌…）
   - 原站视觉/动效特征（布局结构、卡片装饰、徽章/CTA、轮播/滚动收起等）
   - 映射到哪个 waimaoya section（查 section-taxonomy + pattern-library），并**判定 fidelity**：现有 section 渲染结果与原站视觉是否一致？不一致 → custom_required，禁止硬套默认 section
2. 生成 draft 蓝图 → `ree-blueprint-check.js` 自检（结构/type/fidelity/purpose/source/interaction）
3. **用户/架构师视觉保真评审**：逐区块出示「原站截图证据 + visual_spec + fidelity 判定 + 偏差清单」：
   - 语义映射是否正确、visual_spec 是否如实描述原站视觉
   - **1:1 模式下 approximate 逐区块批准**（accepted_deviation 逐项过目）；custom_required 区块展示 dev_spec 设计规格
   - manual 字段补充、interaction 清单完整
   → 全部确认 → status=approved（= 视觉保真承诺）
4. approved 后交给生成器执行

## 6. 常见错误

| 错误 | 后果 | 正确做法 |
|---|---|---|
| 把 DOM 区块名直接当 section type | type 非法 | 按语义映射到 waimaoya section（查 taxonomy） |
| 未 approved 就生成 | 生成器拒绝 | 先评审 |
| manual 字段无 from 仍期望生成 | 生成跳过 + 告警 | 人工补充后再 approved |
| 源区块多实例只映射第一个 | 漏区块 | 用 index 区分，逐一映射 |
| 内容硬编码进 config | 无法后台编辑 | 内容一律进 content_map，config 只放非内容参数 |
| 现有 section 视觉差得远仍硬套（如把 Tab 营销商品区映射成 featured-collection） | 复刻"形似神不似"，被用户判为没复刻 | fidelity 如实判定：视觉不等价 → custom_required → __new__/custom-content |
| 图片字段按清单顺序猜 | 卡片图片错位（如 RVing 卡放 Home Backup 图） | 每个 download 字段带 from（源站具体选择器+序号），生成后逐卡对照 img.src |
| 忽略原站动效（轮播拖动/header 收起/滚动浮现） | 静态 1:1、交互 0 分 | 蓝图 interaction 逐项声明 + QA 层4 CDP 断言 |
| 蓝图无 visual_spec / 评审不看原站截图 | approved 了"映射对但看起来不像"的区块 | 每区块必填 visual_spec（layout/acceptance），评审逐区块出示原站截图对照"像不像" |
| approximate 无偏差清单 | 用户批准后才发现偏差超预期 | 1:1 模式下 approximate 必须 accepted_deviation 逐项列明并经用户批准 |

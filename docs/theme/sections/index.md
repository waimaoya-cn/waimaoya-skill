# 装修卡片特性库（Sections Catalog）总入口

> 模版装修 / 自定义页面内容装修 / 商品描述内容装修在选卡之前，**先查本目录**，快速确定卡片特性、宽度模式与组合方式。

## 目录

| 文件 | 内容 |
|------|------|
| [mirox.md](./mirox.md) | Mirox（B2C，new_default_theme）全部装修卡片特性：渲染结构 / 适用场景 / 位置 / 子块 / 宽度模式 / SEO / GEO / 组合亲和 / 注意 |
| [mirox-sections.json](./mirox-sections.json) | 机器可读知识库（组合脚本消费），87 张卡片全量字段（含 19 张公司信息类新卡） |
| [birox.md](./birox.md) | Briox（B2B，new_default_theme_b2b）首页内容区可添加装修卡片特性：渲染结构 / 适用场景 / 位置 / 子块 / 宽度模式 / SEO / GEO / 组合亲和 / 注意 |
| [birox-sections.json](./birox-sections.json) | 机器可读知识库（组合脚本消费），76 张卡片全量字段 |
| [select-section-combination.js](../../../scripts/theme/select-section-combination.js) | 组合评分脚本：按页面目标/行业/密度/SEO/GEO/宽度偏好推荐卡片组合与单卡查询 |

## 覆盖范围

- Mirox（`new_default_theme`，B2C）：`get-diy-navigation-add-sections` 实测返回 84 张可添加内容卡片（静态 / 数据 / 表单 / 插件 / CSS / 视频 / 企业服务，含 19 张公司信息类新卡）+ 3 张系统卡（header / annoucement / footer），共 87 张。
- 同 identity 的主题实例（如 1087/1090/1091）可添加卡片集合一致，本目录一份覆盖全部实例。
- 页面内容装修（自定义页面 / 商品描述）使用同一套卡片系统（`get-page-content-diy-navigation-add-sections`），本目录同样适用。
- birox（B2B，`new_default_theme_b2b`，主题 1106）：已产出 `birox.md` + `birox-sections.json`（76 张可添加内容卡片），脚本 `--theme birox` 读取复用。

## 使用流程

### 模版装修（home / collection / product 等模板页）

1. 明确页面类型与目标（首屏冲击 / 信任 / 选择 / 故事 / 证言 / 转化）。
2. 查 [mirox.md](./mirox.md) 的「常用组合公式」与「组合总规则」，或运行组合脚本（见下）得到推荐组合。
3. 对照 [mirox.md](./mirox.md) 中每卡的「子块结构」「宽度模式」「注意」填充 settings 与 blocks。
4. 渲染校验（图片、标题、链接、无相邻同质、宽度模式符合预期）。

### 自定义页面内容装修

1. 按页面用途（关于 / FAQ / 联系 / 政策 / 专题）选择主题卡：
   - 关于：`image-with-text` / `about-counter` / `services-style` / `testimonials`
   - FAQ：`collapsible-tabs`（5-10 问，正文 ≥500 词）
   - 联系：`contact-form` + `maps` + `rich-text`
   - 政策/说明：`rich-text` / `custom-content`（正文用 `container` 宽度）
2. 用 `get-page-content-diy-navigation-add-sections` 确认该场景可用卡片后按 [mirox.md](./mirox.md) 填卡。

### 商品描述内容装修

1. 优先用商品详情既有区块；需自建内容卡时选：
   - 卖点：`image-with-text` / `icon-box` / `multiple-image-with-text`
   - 参数：`specifications` / `specifications_image` / `compare-highlight`
   - 信任：`testimonials` / `custom-review`
   - FAQ：`collapsible-tabs`
2. 宽度建议：正文/参数用 `container`，卖点图用 `container-fluid`。

## 组合脚本用法

```bash
# 按条件推荐组合（Top N，默认 8 卡）
node scripts/theme/select-section-combination.js \
  --page-type home --goals hero,trust,select,story,social,convert \
  --industry fashion --density standard --seo 0.8 --geo 0.8 --width container-fluid --top 8

# 单卡特性查询
node scripts/theme/select-section-combination.js --card slider

# 使用 B2B（birox）知识库（已生成）
node scripts/theme/select-section-combination.js --theme birox --page-type home ...
```

参数说明：`--page-type`（home/product/collection/page/product_description）；`--goals`（hero/trust/select/story/social/convert/info/faq，逗号分隔）；`--industry`（fashion/tech/b2b/food/beauty/sport/luxury/general）；`--density`（minimal/standard/rich/ultra）；`--seo/--geo`（0-1 权重）；`--width`（container-fluid/w-full/container）；`--top`（返回条数）。

> 脚本输出为启发式评分，AI 需结合店铺真实商品/专辑数据微调；不进入智能建站流程。

## 新增主题的规范（给后续维护者）

1. 用 `get-diy-navigation-add-sections` 拉取该主题（identity）全部可添加卡片。
2. 逐卡读取 schema（`docs/theme/schemas/<identity>/*.json`）与 liquid 源码，按 mirox.md 的字段结构（类型/来源、渲染结构、适用场景、推荐位置、子块、宽度模式、SEO、GEO、组合亲和、注意）撰写条目到 `<theme>-sections.json`（逐张处理防字段注解丢失），再用 `gen-mirox-catalog.js` / `gen-birox-catalog.js` 从 JSON 生成 `<theme>.md`。
3. 生成 `<theme>.md` + `<theme>-sections.json`（JSON 结构对齐 mirox-sections.json）。
4. 脚本按 `--theme <identity>` 读取对应知识库；缺文件时提示。

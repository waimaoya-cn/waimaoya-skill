# 商品描述 · 图片生成提示词规范 (v2)

> 三级关键词模型：Title Keywords + Section Keywords + Dispersion Keywords

## Prompt 组成模型

```
每张图的 Prompt =
    [Title Keywords] + [Section Keywords] + [Dispersion Keywords]
    + [Style] + [Perspective] + [Color/Tone] + [Lighting] + [Quality] + [Safety Anchors]
```

### 两级差异化 (v4 核心)

| 层级 | 机制 | 解决什么 |
|------|------|----------|
| **跨卡片差异化** | `CARD_SCENE_POOL` — cardIndex 驱动轮换，每卡片不同场景/环境 | 不同 section 图片雷同 |
| **卡片内差异化** | `IMAGE_ANCHORS` — sectionImgCount 驱动轮换，每图不同角度/锚点 | 同一 section 多图相似 |

**IMAGE_ANCHORS**（8 种视觉锚点，按图片序号轮换）：
- `front angle hero shot` / `side profile silhouette` / `quarter angle elevated` / `bottom-up low angle` / `top-down bird eye` / `diagonal off-center` / `extreme close-up feature` / `mid-action dynamic`

**CARD_SCENE_POOL**（按卡片类型，每卡片轮换不同场景）：
- `image-with-text` → `living room` / `outdoor` / `laboratory` / `office` / `rooftop` / `kitchen`
- `slider` → `hero shot` / `action scene` / `detail close-up` / `lifestyle` / `silhouette`

### Prompt 完整结构 (v4)

```
[Title Keywords] + [Section Keywords] + [Card Scene] + [Image Anchor] + [Dispersion]
+ [View] + [Composition] + [Style Scene] + [Style] + [Tone] + [Lighting] + [Quality] + [Safety]

## 脚本用法

```bash
# 基础用法
node scripts/products/generate-prompts.js temp/_desc.json --product="drone warfare"

# 带发散关键词（来自 3b-0 产出）
node scripts/products/generate-prompts.js temp/_desc.json \
  --product="drone warfare" \
  --dispersion="aerial combat,military technology,surveillance,stealth,battlefield"
```

## 提示词标准结构

```
[title_keywords], [section_keywords], [dispersion_element],
[view perspective] [composition], [scene],
[style], [color tone], [lighting],
8K ultra HD, commercial grade,
no text, no logos, no watermarks, no letters
```

## 各要素规范

### 卡片主题
- 从卡片标题提炼核心对象

### 关联元素
- 从卡片文案提取形容词和意象词
- 从卡片数据提取数字或状态

### 差异化视角（同一卡片多图关键）

| 图片序号 | 视角 | 构图 | 景别 |
|---------|------|------|------|
| 图1 | 环境视角 | 全景展开 | 大场景 |
| 图2 | 主体视角 | 居中聚焦 | 中景 |
| 图3 | 细节视角 | 特写放大 | 局部 |
| 图4 | 人物视角 | 手持/场景融入 | 中近景 |
| 图5 | 俯瞰视角 | 俯瞰平铺 | 全貌 |

### 场景
- 商品类：简约棚拍 / 居家生活 / 户外自然 / 静物桌面
- 内容类：办公室 / 会议室 / 城市街景 / 抽象背景
- 品牌类：工坊 / 展厅 / 自然外景 / 抽象艺术背景

### 艺术风格
- 商品类：产品摄影 / 生活方式摄影 / 3D渲染
- 品牌类：写实摄影 / 纪实风格 / 艺术插画
- 内容类：扁平插画 / 极简线稿 / 渐变质感

### 色彩方案
- 同一卡片内统一不变
- 差异化体现在不同卡片之间

### 灯光

| 图片序号 | 灯光微调 |
|---------|----------|
| 图1 | 柔光均匀 |
| 图2 | 侧光立体 |
| 图3 | 聚光强调 |
| 图4 | 自然光感 |
| 图5 | 均匀布光 |

### 画质约束
- 统一：高细节 / 超高清 / 锐利 / 商业级

---

## 卡片类型与关键词映射

### 商品类卡片

| 卡片类型 | 常见关键词 | 关联意象 |
|---------|-----------|----------|
| slider | 首屏/主视觉/Hero | 冲击力/品牌调性 |
| image-with-text | 卖点/特性/功能 | 产品图/场景 |
| image-with-text-1 | 卖点排列/特性列表 | 排列/组合/对比 |
| icon-box | 功能特色/亮点 | 图标/符号/简洁 |
| specifications | 规格/参数 | 数据/图表 |
| compare-highlight | 对比/竞品 | 对比/差异 |

### 内容类卡片

| 卡片类型 | 常见关键词 | 关联意象 |
|---------|-----------|----------|
| rich-text | 介绍/欢迎/概述 | 文字背景/装饰 |
| collapsible-tabs | 答疑/帮助/指南 | 问号/书本/对话 |
| custom-content | 自定义/灵活 | 根据内容 |

---

## 卡片类型与风格匹配指南

| 卡片类型 | 推荐风格 | 推荐场景 | 色调倾向 |
|---------|---------|---------|----------|
| slider | 产品摄影 | 简约棚拍/户外 | 中性/明亮 |
| image-with-text | 产品摄影/生活方式 | 简约棚拍/居家 | 中性/温暖 |
| image-with-text-1 | 产品摄影/生活方式 | 简约棚拍 | 中性/明亮 |
| rich-text | 生活方式/扁平插画 | 办公室/抽象 | 清爽/柔和 |
| icon-box | 扁平插画/极简 | 抽象背景 | 清爽 |
| collapsible-tabs | 扁平插画 | 抽象背景 | 清爽/冷调 |
| compare-highlight | 产品摄影 | 简约棚拍 | 中性 |

---

## 关键词提取规则

1. 从卡片 title/heading 提取核心名词
2. 从卡片 subheading/description 提取意象词和形容词
3. 根据卡片类型匹配对应的场景和风格
4. 组合成画面主体的具体描述

---

## 同一卡片内多图差异化矩阵

| 图片序号 | 视角 | 构图 | 景别 | 灯光微调 |
|---------|------|------|------|----------|
| 图1 | 环境视角 | 全景展开 | 大场景 | 柔光均匀 |
| 图2 | 主体视角 | 居中聚焦 | 中景 | 侧光立体 |
| 图3 | 细节视角 | 特写放大 | 局部 | 聚光强调 |
| 图4 | 人物视角 | 手持/场景融入 | 中近景 | 自然光感 |
| 图5 | 俯瞰视角 | 俯瞰平铺 | 全貌 | 均匀布光 |

---

## Prompt 生成流程

```
description_json 中每个 section
│
├─ 提取 section heading/subheading/description 文字
├─ 提取关键词（名词 + 意象词）
├─ 按卡片类型匹配场景/风格/色调
├─ 应用差异化视角矩阵（多图时每图不同视角/构图/灯光）
└─ 组合成完整英文 prompt
```

### 脚本用法

```bash
# 根据 description_json 生成增强 prompt 列表
node scripts/products/generate-prompts.js temp/_desc.json --product="产品关键词"

# 输出: temp/_product_prompts.json（供 build-product-desc.js 自动检测使用）
```

> `build-product-desc.js` 会自动检测 `temp/_product_prompts.json`：存在则使用增强 prompt，不存在则回退到 `--product` 关键词的简单拼接。

---

## 完整输出格式

```
卡片标题：[卡片标题]
卡片类型：[商品类/品牌类/内容类/营销类]
关键词：[提取的关键词列表]
图片数量：[N张]

图1：[差异化视角标签] + [完整英文提示词]
图2：[差异化视角标签] + [完整英文提示词]
图3：[差异化视角标签] + [完整英文提示词]
```

---

## 示例

### 商品类卡片

**卡片标题**：Best Sellers / 热销爆款
**卡片文案**：月销超过5000件，顾客回购率第一
**卡片数据**：销量 5000+
**卡片内图片数量**：3张

提取关键词：热销 / 爆款 / 5000+ / 回购 / 第一

**图1（环境视角/全景）**：
Busy modern storefront with crowd of shoppers gathering outside, warm amber and white color scheme, lifestyle photography style, wide environmental composition, bright diffused daylight, 8K ultra HD.

**图2（主体视角/中景）**：
Display pedestal featuring glowing number one badge with floating shopping bags and confetti, clean product photography, minimalist beige background, centered mid-shot composition, soft studio side lighting, high detail commercial grade.

**图3（细节视角/特写）**：
Close-up of premium product texture with subtle sparkle details and woven label, macro product photography, warm neutral tones, extreme close-up composition, focused spotlight highlighting fabric grain, 8K sharp detail.

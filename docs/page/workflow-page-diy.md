# 自定义页面内容装修 Workflow

> 智能建站中的导航落地页同时读 [图文页面规范](../workflows/site-builder/visual-pages.md) 与 [内容语言规范](../workflows/site-builder/content-language.md)。用户已允许按商品调整卡片时按实际授权选择可调结构的流程，记录依据与目标，不重复询问；保留缓存、schema、渲染和发布门禁。

> **智能建站页面规则优先**：涉及整站页面时按 [custom-pages](../workflows/site-builder/custom-pages.md) 和 [visual-pages](../workflows/site-builder/visual-pages.md) 的业务/问题/布局/图片规范；已获页面范围授权可内部继续，不为每页重新索取相同确认。多页从共同主题tokens出发选择不同用途布局；严格模式可选不同真实样例，结构调整按实际授权与schema实施。
>
> 页面装修与商品描述装修分别执行。自定义页使用商品作视觉素材时必须以原商品图为AI参考生成并留记录，不直接贴原图；真实证书/工厂证明资料不生成式重造。

> 通过装修卡片（sections/blocks）构建自定义页面的内容区 `body_html`。
> 本质 = 读取 `.liquid` 文件 → 解析 `{% schema %}` → 构建 `description_json` → 渲染 HTML → 提交。
> 仅适用于 `description_json_status=1`。`status=2` 直接用 `body_html` 即可，不走本工作流。

> 🚨 **入口铁律**：本文件是“用户明确指定页面内容部分使用模板装修”时才允许进入的例外流程。普通页面创建、智能建站核心页、图文页均默认直接生成 HTML，并使用 `description_json_status=2`；不得由 Agent 自动把页面升级为 DIY。进入前必须用 `content-mode-choice.js record --entity=page` 记录当前会话的用户原始指令；没有证据立即退出本工作流。
> 🎯 **选卡组合先查卡片特性库**：见 [装修卡片特性库总入口](../theme/sections/index.md)（覆盖 Mirox B2C 87 张卡片：特性/宽度模式/SEO/GEO/组合规则，可用 `select-section-combination.js` 快速生成组合）。


---

## 装修模式

| 模式 | 说明 |
|------|------|
| 🌴 **宽松模式** | AI 自由选择装修卡片组合，可增删卡片、调整结构。⚠️ 效果不稳定，可能需要多轮迭代 |
| ⭐ **严格模式**（默认） | 从 `docs/page/samples/{identity}/` 匹配最佳示例，替换文字/图片。✅ 结构不动，效果稳定 |
| 🔄 **页面复用模式** | 克隆已有自定义页面的 `description_json`（通过页面 ID），替换文字 + 图片。✅ 适合批量创建同风格页面 |

> 用户已经明确选择“模板装修”后，若未进一步选择模板装修子模式，则默认严格模式。用户说「复用页面 ID xxx」即触发页面复用模式。未明确选择模板装修不属于“不选子模式”，而是直接 HTML，禁止进入本文件。

---

## 模式分流

```
用户请求"创建/更新自定义页面"
│
├─ description_json_status=2 → 直接调 page API 填 body_html
│
└─ description_json_status=1 → 走本工作流
    │
    ├─ 用户指定「复用页面 ID xxx」→ 🔄 页面复用模式
    │    ├─ Step 0: page/info → 读取源页面 description_json
    │    ├─ Step 3a: 收集本地图片 + 确认标题
    │    ├─ Step 3b: 页面画像 + 源页面结构预览 + 替换清单
    │    │    └─ 🛑 硬性阻断点，未确认 → 禁止执行
    │    └─ 用户确认 → Phase 2 执行（克隆 → 替换 → 渲染 → 提交）
    │
    ├─ 已明确要求模板装修但未指定复用页面 → ⭐ 严格模式 / 🌴 宽松模式
    │    ├─ Step 3a 第一段：收集装修模式 + 本地图片
    │    ├─ Step 3b 第二段：发散思维→大纲→卡片分配→页面画像→Top 5→确认
    │    │    └─ 🛑 硬性阻断点，未确认 → 禁止执行
    │    └─ 用户确认 → Phase 2 执行
```

## 数据流

```
0. init + system-setting/basic-get → 默认语言 + shop_theme_identity
1. get-shop-theme-list → theme_id
   🔄 复用: page/info?source_page_id → 源 description_json
   1b. file-content-get(settings_data.json) → 全局配色方案
2. file-content-get → sections/{type}.liquid → {% schema %}
3a. 第一段：模式/本地图片
3b. 第二段：页面画像 + Top 5 匹配 + 确认表 → 🛑 等确认
4. 按 template/schema 构建 → description_json
5. 图片处理: 扫描 → 本地匹配/AI生图 → 上传 → 回填
6. 渲染body_html + page/create或update → 提交
7. 验证

## ⚙️ 部署依赖

| 依赖 | 说明 | 是否必需 |
|------|------|:--:|
| Node.js v18+ | 运行所有脚本 | ✅ 必需 |
| Python 3 + PIL/Pillow | `cropAndCompress` 裁切图片 | ⚠️ 推荐（无则跳过裁切） |
| `config/image-ai-config.json` | AI 生图基础配置（可分享） | ✅ 宿主原生生图或外部 Provider Key |
| `data/waimaoya-shared/image-ai-config.json` | API Key（不分享） | ✅ 宿主原生生图或外部 Provider Key |

---

## Step 0: 架构检查 + 语言确定

```bash
# 0a. 架构检查
node scripts/proxy/api-call.js GET /api/skill/base/init

# 0b. 店铺默认语言
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get

# 0c. 渲染预览检查（Phase 1 前必跑；失败禁止继续）
node scripts/theme/ensure-render-preview.js
```

| 返回字段 | 判断/用途 |
|----------|----------|
| `shop_theme_identity` | 以 `new_` 开头 → ✅ 继续；否则 → ❌ 退出 |
| `shop_type` | `10`=B2C → `new_default_theme`；`20`=B2B → `new_default_theme_b2b` |
| `language` | 店铺默认语言代码（如 `en`=`English`, `zh`=`中文`）。**所有页面文字、meta 信息必须使用此语言** |

> 💬 **语言规则**：从 `system-setting/basic-get` 的 `data.language` 获取默认语言。`text` 字段用默认语言，`lang_params` 用 `{}`（不填翻译）。例如 `language="en"` → 所有文字用英文。
> ⚠️ **展示语言时只用代码，不挂国旗**：`language` 是语言代码（如 `en`、`zh`、`fr`），不是国家代码（GB、CN、FR）。不要用 🇬🇧🇨🇳🇫🇷 国旗 emoji 表示语言，直接写 `en (English)`。
> **渲染预览检查**：通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

## Step 1: 获取 theme_id + 可用卡片 + 全局配色方案

> `theme_id` 来自 `get-shop-theme-list`。取 `is_default=1` 且 `identity="new_default_theme"` 的记录 id。严格模式下可跳过 Step 1c/2（使用示例模板，无需读取卡片）。

### 1a. 获取 theme_id

```bash
node scripts/proxy/api-call.js GET /api/skill/theme/get-shop-theme-list
# → 找到 is_default=1 且 identity 以 new_ 开头（按 shop_type 取 new_default_theme / new_default_theme_b2b）的记录 → theme_id
```

### 1b. 读取全局配色方案

装修卡片的 `color_scheme` 配置项的值来自模版全局配置。读取当前发布模版的 `config/settings_data.json`：

```bash
'{"theme_id":"{id}","dir_name":"config","file_name":"settings_data.json"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content
```

从返回的 `data.file_content.content`（JSON 字符串）中 `JSON.parse` 取出 `current.color_schemes`。

**color_scheme 结构**：每个方案是一个 key → `{settings: {background, text, heading_text, button, button_label, ...}}`。

```json
"color_schemes": {
  "default": { "settings": { "background": "#FFFFFF", "text": "#222222", ... } },
  "dark":    { "settings": { "background": "#000000", "text": "#FFFFFF", ... } },
  "footer":  { "settings": { "background": "#F5F5F5", "text": "#000000", ... } },
  ...
}
```

常用内置方案：

| 方案 key | 背景色 | 文字色 | 适用场景 |
|---------|--------|--------|----------|
| `"default"` | `#FFFFFF` | `#222222` | 标准白底，通用 |
| `"dark"` | `#000000` | `#FFFFFF` | 深色模式，科技/现代感 |
| `"footer"` | `#F5F5F5` | `#000000` | 浅灰底，页脚/低调区块 |
| `"badge-hot"` | `#9A84C8` | `#FFFFFF` | 紫色强调 |
| `"badge-new"` | `#49A594` | `#FFFFFF` | 青色强调 |
| `"badge-sale"` | `#DA3F3F` | `#FFFFFF` | 红色促销 |

> 除了内置方案，`settings_data.json` 中可能还有用户自定义方案（如 `scheme-xxx`）。**使用前先读取确认可用方案列表**，不要凭记忆猜方案名。

> ⚠️ **选择策略**：遍历所有 section，统一使用 `"default"` 或根据页面气质选择一致方案。**禁止混用色调冲突的方案**（如 default 和 dark 混用）。

### 1c. 可用卡片列表（宽松模式选卡时需要）

```bash
'{"theme_id":"{id}","page_type":"page"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-page-content-diy-navigation-add-sections
# → data.sections.section_arr.static
```

## Step 2: 读取卡片 .liquid 文件（理解配置项）

对**每个**要使用的卡片 type，读取对应的 `.liquid` 文件：

```bash
'{"theme_id":"{id}","dir_name":"sections","file_name":"slider.liquid"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content
```

从返回的 `data.file_content.content` 中提取 `{% schema %}...{% endschema %}` 之间 JSON，了解：
- `settings` 数组 → 有哪些可配置字段（id、type、default）
- `blocks` 数组 → 子卡片类型及配置项
- `presets` → 预设值参考

> 📌 Schema 语法基础 → **[../theme/liquid/](../theme/liquid/)** （basics / schema-basic / schema-items / schema-text / schema-values 等）
> 📌 Schema 类型 → JSON 值格式 → **[page-diy-config.md](./page-diy-config.md)**
> 📌 字段名陷阱 → **[page-diy-gotchas.md](./page-diy-gotchas.md)**

## Step 3: Phase 1 — 二段式提交

> 🛑 **硬性阻断点**。必须先展示完整确认信息，等用户明确说「确认」后才能进入 Phase 2 执行。

### Step 3a: 第一段 — 信息收集

收集用户意图后，先展示模式选择：

```
请选择装修模式：
  🔄 页面复用 — 克隆已有页面 ID 的 description_json。
      适合批量创建同类型页面。指定「复用页面 ID xxx」。
  🌴 宽松模式 — AI 自由发挥，可调配配色、增删装修卡片、调整结构。
      ⚠️ 效果不稳定，可能需要多轮对话逐步调整。
  ⭐ 严格模式 — 使用示例模板，文字替换 + 图片替换。
      ✅ 结构不动，效果稳定（不选则默认）。

📁 本地图片（可选）：
  提供文件夹路径 → 优先从本地匹配图片；不提供 → AI 自动生图。
  匹配规则：本地图尺寸 ≥ 目标尺寸 + 面积 ≤ 3× 目标面积 → 评分优选 → 裁切。
  找不到匹配 → 自动回退 AI 生图。
  支持 jpg/png/webp/gif，自动递归搜索子文件夹。
```

> ⚙️ 默认值：严格模式 + AI 生图。用户直接回复「确认」即按默认执行。
>
> 🤖 **自动模式检测**：
> - 用户说「复用页面 ID xxx」 → 🔄 页面复用
> - 用户提供了本地图片文件夹，且说了"宽松" → 🌴 宽松
> - 已明确要求模板装修，其余子模式未指定 → ⭐ 严格（默认，不询问）
>
> 用户未提及“页面内容使用模板装修”时，不展示三种装修子模式、不进入本工作流，直接用 HTML 创建页面。只有模板装修已经被明确指定，才可按默认严格子模式走二段式提交。

---

### Step 3b: 第二段 — AI 确认计划

> 🚨 三种模式各有不同的确认内容（见下方各小节）：严格模式展示 Top 5 匹配，宽松模式展示卡片组合，复用模式展示源页面结构预览 + 替换清单。

### 3b-0. 发散思维 → 内容大纲 → 卡片分配（必须先做）

> 🛑 **在生成页面画像之前，必须先完成：发散 → 大纲 → 卡片分配。** 这是防止内容跑偏的关键步骤。

**三步流程**：

```
标题/内容输入
  ↓
① 发散思维 — 解析关键词→发散主题→页面定位
  ↓
② 内容大纲 — 确定 section 数量→每个 section 讲什么→叙事连贯性
  ↓
③ 卡片分配 — 大纲内容分配到具体装修卡片类型→每张卡片承载什么
```

#### ① 发散思维

1. **解析标题关键词**：逐个拆解标题中的每个词，理解其含义和辐射范围
2. **发散相关主题**：基于解析结果，列出 4-6 个内容维度
3. **确定页面定位**：这是一个什么类型的页面？谁来看？传达什么情绪？

#### ② 生成内容大纲

根据发散结果，确定 section 数量和每个 section 的内容主题。确保叙事有起承转合。

| Section | 主题 | 核心信息 | 情绪 |
|:--:|------|---------|------|
| 1 | {开头·吸引注意} | {一句话} | {情绪词} |
| 2 | {发展·展开内容} | {一句话} | {情绪词} |
| 3 | {高潮·核心展现} | {一句话} | {情绪词} |
| 4 | {结尾·行动号召} | {一句话} | {情绪词} |

#### ③ 大纲分配到装修卡片
> 🚨 **模块角色先行（v6.102，规范见 [content-quality.md](../theme/content-quality.md)）**：每张卡片在写内容前先定义 `module_goal / target_customer_question / content_angle / required_information`；同一页面不同卡片必须回答不同问题、使用不同角度，禁止同义重复；描述 ≥40 词且包含有用信息（工艺/参数/流程/价值），禁无事实营销词；未确认事实不写，占位用明显占位符。

根据每个 section 的内容特征，匹配最合适的装修卡片类型：

| Section | 内容 | 推荐卡片 | 理由 |
|:--:|------|---------|------|
| 1 | {开头内容} | {slider / image-with-text-2 / ...} | {为什么选这个卡片} |
| 2 | {发展内容} | {rich-text / image-with-text / icon-box / ...} | |
| 3 | {高潮内容} | {image-with-text-1 / gallery / ...} | |
| 4 | {结尾内容} | {newsletter / image-with-text-2 / ...} | |

> 📌 卡片分配后，3b-2 评分匹配时优先选卡片类型最接近的示例模板。

**完整输出示例**（`海边美女` → Beach Beauty）：

```
💡 内容发散 — "海边美女"

📖 关键词解析
- 海边 → 沙滩/海浪/阳光/海风/海岸线
- 美女 → 人物/时尚/模特/优雅/女性魅力/人像摄影

💭 发散主题
1. 海滩时尚穿搭 — 夏季裙装、沙滩配饰、海岸风造型
2. 海岸人像摄影 — 金色时刻、海浪背景、自然光影
3. 夏日美妆护肤 — 防晒光泽、海洋护肤、夏日妆容
4. 沙滩模特大片 — 专业人像、姿态美学、视觉冲击
5. 海边生活方式 — 自由灵魂、海洋情怀、度假心态

📍 页面定位
- 类型：女性时尚 × 海岸人像 视觉展示页
- 受众：时尚爱好者 / 摄影师 / 女性生活方式人群
- 调性：优雅自信、金色温暖、自由不羁

📝 内容大纲

| Section | 主题 | 核心信息 | 情绪 |
|:--:|------|---------|------|
| 1 | Summer Elegance | 海岸线与优雅相遇的第一眼 | 惊艳·开阔 |
| 2 | Sun-Kissed Glow | 阳光赋予肌肤的自然光泽 | 温暖·自信 |
| 3 | Golden Hour Beauty | 金色时刻的人像之美 | 浪漫·沉醉 |
| 4 | Coastal Fashion | 海滩是终极T台 | 自由·力量 |

📐 大纲分配到卡片

| Section | 内容 | 推荐卡片 | 理由 |
|:--:|------|---------|------|
| 1 | 首屏冲击·海岸优雅 | image-with-text-tab | 左图右文+Tab，首屏展示品牌调性 |
| 2 | 阳光光泽·自然美 | image-with-text-tab | 图文并茂，适合人像+文字 |
| 3 | 金色时刻·人像大片 | image-with-text-tab | Tab 切换不同角度的人像 |
| 4 | 海岸时尚·终极T台 | image-with-text-tab | Tab 展示穿搭/姿态/生活方式 |
```

> 🚨 如果用户给了标题没给内容，必须完整走 ①②③ 三步。如果用户给了标题+内容，将用户内容融入发散结果。

#### 3b-1. 读取可用示例

根据 `shop_theme_identity` 确定示例目录：

| identity | 示例目录 | 示例数 |
|----------|---------|:-----:|
| `new_default_theme` | `docs/page/samples/new_default_theme/common/` | 10（6 通用样式 + 4 公司信息类：company-profile/services/team/faqs） |
| `new_default_theme_b2b` | `docs/page/samples/new_default_theme_b2b/` (common/ + solar/) | 23（common 10 + solar 13，含 4 个公司信息类：company-profile/services/team/faqs） |

读取 `sample_page_data.json` 获取示例索引（名称、预览图、分类）。

#### 3b-2. 分析用户意图 → 评分匹配

根据用户请求提取关键维度，对每个示例评分：

| 评分维度 | 权重 | 说明 |
|---------|:----:|------|
| 内容类型匹配 | 35% | 关于我们/FAQ/定价/联系/服务/订阅等语义匹配 |
| 卡片数量相似 | 25% | 示例 section 数与用户期望的复杂度匹配 |
| 卡片类型兼容 | 20% | 示例卡片是否与用户描述的功能需求一致 |
| 风格匹配 | 15% | 暗黑/全宽/图文/定价等视觉风格匹配 |
| 图片丰富度 | 5% | 已有示例图片数 vs 需要新生成数 |

#### 3b-3. 展示确认表

**严格模式**：

```
📋 自定义页面装修方案 — {页面标题}

📄 页面画像（至少 4 维度）

| 维度 | 内容 |
|------|------|
| 🏷️ 页面类型 | {关于我们 / FAQ / 服务介绍 / 定价 / 联系 / 品牌故事} |
| 🎨 风格 | {视觉调性，如"夏季海滩·明亮温暖·度假氛围"} |
| 👤 目标受众 | {浏览者画像} |
| 💡 内容要点 | {核心内容，至少 3 点} |

📐 示例模板 Top 5（必须至少 5 个）

| 排名 | 模板 | 卡片 | 特点 | 匹配度 |
|------|------|:--:|------|:--:|
| 🥇 | {name} | {N} | {一句话特点} | ⭐⭐⭐⭐⭐ {X.X} |
| 🥈 | {name} | {N} | {一句话特点} | ⭐⭐⭐⭐ {X.X} |
| 🥉 | {name} | {N} | {一句话特点} | ⭐⭐⭐½ {X.X} |
| 4 | {name} | {N} | {一句话特点} | ⭐⭐⭐ {X.X} |
| 5 | {name} | {N} | {一句话特点} | ⭐⭐⭐ {X.X} |

🎯 推荐 **{name}**：{一句话理由}

⏸️ 请确认（粗体 = 默认）

| 项目 | 选项 |
|------|------|
| 示例模板 | **{推荐}** / {备选1} / {备选2} |
| 装修模式 | 宽松 / **严格** |
| 页面标题 | **{title}** / 自定义 |
| 🖼️ 图片 | **AI 自动生图** / 使用本地图（需本地文件夹路径） |

回复「确认」即执行 🚀
```

**宽松模式**：

```
📋 自定义页面装修方案 — {页面标题}

📄 页面画像

| 维度 | 内容 |
|------|------|
| 🏷️ 页面类型 | {自定义} |
| 🎨 风格 | {视觉调性} |
| 👤 目标受众 | {浏览者画像} |
| 💡 内容要点 | {核心内容} |

🎨 装修模式
🌴 **宽松** ← AI 自由选卡，结构可调

📐 卡片组合

| 顺序 | 卡片 | 用途 |
|:----:|------|------|
| 1 | slider | 首屏 Hero 大图 |
| 2 | rich-text | 欢迎介绍文字 |
| 3 | image-with-text-1 ×3 | 核心卖点卡片 |
| 4 | gallery | 图片画廊 |

⏸️ 请确认（粗体 = 默认）

| 项目 | 选项 |
|------|------|
| 装修模式 | **宽松** / 严格 |
| 页面标题 | **{title}** / 自定义 |
| 🖼️ 图片 | **AI 自动生图** / 使用本地图（需本地文件夹路径） |

回复「确认」即执行 🚀
```


#### 3b-4. 🔄 页面复用模式 — 确认计划

> 用户指定「复用页面 ID {id}」后触发此流程。

**3b-4a. 读取源页面**

```bash
node scripts/proxy/api-call.js POST "/api/skill/page/info?id={source_page_id}"
```

读取返回的 `data.description_json`。必须验证：
- `description_json_status === 1` → ✅ 有装修数据，可复用
- `description_json_status === 2` → ❌ 源页面无装修数据，切换严格模式
- `description_json` 为空 → ❌ 切换严格模式

**3b-4b. 分析源页面结构**

对克隆的 `description_json` 做结构分析：

```
🔍 源页面 #{id} "{source_title}" 结构分析

| 序号 | Section 类型 | Block 数 | 图片字段数 | 文本字段要点 |
|:----:|-------------|:------:|:--------:|------------|
| 1 | {type} | {N} | {M} | {key text fields} |
| 2 | {type} | {N} | {M} | {key text fields} |
...

📊 汇总：{total_sections} sections · {total_blocks} blocks · {total_images} 图片 · {total_texts} 文本字段
```

**3b-4c. 展示替换确认表**

```
📋 自定义页面装修方案 — {新页面标题}

📄 页面画像

| 维度 | 内容 |
|------|------|
| 🏷️ 页面类型 | {从源页面推断} |
| 🎨 装修模式 | 🔄 页面复用（源: 页面 #{source_id}「{source_title}」） |
| 🧬 源页面结构 | {N} sections · {M} blocks · {I} 图片字段 |
| 💡 替换策略 | 保留结构 → 逐 section 替换文字（按新标题重写）→ 清空所有图片 → 重新匹配/生图 |

⏸️ 请确认

| 项目 | 选项 |
|------|------|
| 装修模式 | **🔄 页面复用（源: #{source_id}）** / 切换严格模式 |
| 页面标题 | **{新标题}** / 自定义 |
| 🖼️ 图片 | **AI 自动生图** / 使用本地图（需本地文件夹路径） |

回复「确认」即执行 🚀
```

> 🚨 复用模式下，`description_json` 结构完全保留，只替换：文字内容 + 图片 URL。不改 sections/blocks 的顺序和类型。

## Step 4: Phase 2 — 构建 description_json

> ⚠️ 严格模式下，基于 Step 3 选定的示例 JSON 模板修改；宽松模式下从头构建。
> 🚨 **核心原则**：从 `.liquid` 的 `{% schema %}` 读取 ALL 字段（section settings + block settings），每个字段都必须填写，不留空值。

### 4️⃣ 页面结构建议

> 💡 最佳 section 数量：**3-5 个**。太少显单薄，太多拖沓冗长。

推荐布局（从上到下）：

```
1. Hero 首屏   → slider 或 image-with-text-2（全宽大图 + 主标题）
2. 介绍文字   → rich-text（欢迎词/核心介绍，配 3 张装饰图）
3. 核心内容   → image-with-text-1 ×5 cards 或 image-with-text（图文展示）
4. 补充内容   → gallery / testimonials / collapsible-tabs（图片集/评价/FAQ）
5. 结尾 CTA   → newsletter / image-with-text-2（订阅或行动号召）
```

禁忌：
- ❌ 两个 fullscreen image-with-text-2 紧挨（视觉疲劳）
- ❌ 过于相似的卡片类型连用 3 次以上
- ❌ section < 2 个（内容贫乏）或 > 8 个（过长）

### 4a. 加载模板

**严格模式 / 页面复用模式**：从以下来源加载完整的 `description_json`：

| 模式 | 加载来源 | 方法 |
|------|---------|------|
| ⭐ 严格 | `docs/page/samples/{identity}/{category}/{name}.json` | 读取本地文件 |
| 🔄 复用 | `page/info?id={source_page_id}` → `data.description_json` | API 调用 |
| 🌴 宽松 | 无模板，从头构建 | 用 `{% schema %}` 字段 |

**严格模式**：

从 `docs/page/samples/{identity}/{category}/{name}.json` 加载选定示例的**完整** `description_json`。

> 🚨 示例模板通常包含**多个 sections**（如 services-style 有 5 个 section: service ×4 + rich-text 间隔），必须全部加载、全部使用。不能只取第一个 section 类型自行构建。

### 4b. 修改模板内容
> 🚨 **内容质量（v6.102）**：按 [content-quality.md](../theme/content-quality.md) 的模块角色与最低长度重写文字（About ≥150 词 / Feature 描述 40-80 词 / FAQ 直接回答）；同页去重、评分 <80 重写。

> 🔄 复用模式：模板即源页面 `description_json`，以下修改同样是清空文字/图片 → 替换。

对加载的模板进行以下修改：

1. **生成新 section key**：`{type}-{8位随机字母数字}`，同时更新 `settings.cardID`
2. **替换文字**：用户提供的文字内容按默认语言填入（`lang_params` 用 `{}`）
3. **颜色方案**：根据页面气质选择 `color_scheme`（可用方案列表来自 Step 1b 读取的全局配置）

> 📌 选择策略：遍历所有 section，**统一使用相同 color_scheme** 或互补方案。禁止混用色调冲突的方案（如 default 和 dark 混用）。
> 如果 Step 1b 读取了全局配色方案，引用实际方案名而非凭记忆猜测。
4. **清空图片**：所有 `image_picker` 字段设为空值（`src:""`），后续 Step 5 统一生成
5. **全部字段必填**：模板中已有的字段值保留，缺失的字段按 schema 默认值补全（见 4e）
6. **移动端图片**：每个图片字段同时设置 PC 图 + mobile 图（如 `image` + `mb_image`/`mobile_image`）。移动端用竖图（比例 ~3:4），尺寸参考 IMAGE_SIZE_MAP 中的 mb_ 条目
7. **移动端列数**：多列卡片（gallery/image-with-text-1）设置 `columns_mobile="2"` 或 `"1"`，避免移动端太挤

### 4c. 宽松模式：从头构建

宽松模式下无模板参考，从零构建 `description_json`。

**步骤**：

1. **选卡**：根据页面需求从 `section_arr.static` 中选择 3-5 张卡片
2. **生成 key**：每张 section 用 `{type}-{8位随机}` 格式
3. **读 schema**：对每张选中的卡片，读取 `.liquid` 文件 → 解析 `{% schema %}` → 了解所有字段
4. **填字段**：按 **4d. 字段填写规则** 逐一填写每个 field（包括 settings + blocks）
5. **写文字**：根据用户意图，按默认语言生成每个文字字段内容
6. **清空图片**：所有 `image_picker` 设空值，后续统一生成
7. **设置 order**：按从上到下顺序排好 `order` 数组

> 🚨 宽松模式最容易遗漏 block settings 字段。读完 schema 后列出「字段清单」逐个打钩，确保一个不漏。

### 4d. 字段填写规则（适用 section settings 和 block settings）

对 `{% schema %}` 中的每个 `settings[]` 字段，按其 `type` 填写：

| Schema type | JSON 填写规则 | 示例 |
|------------|-------------|------|
| `text` (单行) | 填 `""`（空字符串） | `"custom_class": ""` |
| `text` (textarea) | 填 `""` | `"custom_css": ""` |
| `number` | 填 `0` | `"overlay_opacity": 45` (有 default 用 default) |
| `checkbox` | 填 `true` 或 `false`（schema 的 default） | `"visibility": true` |
| `select` | 填 **default 值**，无 default 取 options[0].value | `"container": "w-full"` |
| `radio` | 填 **default 值** | `"layout": "layout-1"` |
| `range` | 填 **default 值** | `"padding_top": 50` |
| `color` | 填 `""` 或 hex 值 | `"#FFFFFF"` |
| `color_scheme` | 填 schema default 或 `"default"` | `"color_scheme": "default"` |
| `language_input` | 填 `{"text":"","lang_params":{}}`（有内容则填内容） | `"heading": {"text":"Title","lang_params":{}}` |
| `image_picker` / `image` | 填空对象 | 见下方 |
| `url` | 填空 url 对象 | `{"url_type":"","url_value":"","object_id":"","object_title":""}` |
| `header` / `paragraph` | **不出现**在 JSON settings 中（UI 展示用） | — |
| `custom_css` | 填 `""`（需要自定义样式时才填 CSS 代码） | `"custom_css": ".f-section-py{margin-top:0}"` |
| `custom_class` | 填 `""` 或 `null`（需要自定义 class 时才填） | `"custom_class": "hero-section"` |

**image_picker 空对象**：
```json
{"src":"","alt":{"text":"","lang_params":{}},"width":0,"height":0,"ratio":"","type":""}
```

**url 空对象**：
```json
{"url_type":"","url_value":"","object_id":"","object_title":""}
```

> 🚨 section settings 和 **block settings 都要按此规则填写**，一个不漏。strict 模式从示例模板补全缺字段，loose 模式按 schema 逐一构建。

### 4e. 常见缺少字段（严格模式模板补全）

示例模板可能缺少某些字段（因为后台 UI 只保存用户修改过的值），需要从 schema 补全：

| 卡片 | 常缺字段 | 默认值 |
|------|---------|--------|
| image-with-text-2 | `overlay_opacity`, `overlay_color`, `enable_bg_zoom_effect`, `parallax_direction` | `45`, `"#000000"`, `true`, `"vertical"` |
| slider | `show_overlay`, `autorotate_speed`, `use_content_above` | `false`, `5`, `false` |
| gallery | `use_scroll_mobile`, `columns_mobile`, `icon` | `true`, `"2"`, `"none"` |
| rich-text | `content_alignment`, `animations` | `"center"`, `"inherit"` |

### 4f. 维护 order 数组

`order` 数组顺序 = section 从上到下的渲染顺序。

### 4g. SEO 元数据

页面创建时必须设置 SEO 字段，不可留空：

| 字段 | 生成规则 | 示例 |
|------|---------|------|
| `meta_title` | `{页面标题} — {站点名}`（站点名来自 `system-setting/basic-get` 的 `data.site_name`） | `About Us — WAI_MAO_YA` |
| `meta_description` | 2-3句核心内容摘要，≤150 字符，含关键词 | `Explore our strategic roadmap, growth plans, and innovation pipeline.` |
| `meta_keywords` | 5-8 个逗号分隔关键词 | `corporate planning,strategy,growth,innovation` |

```bash
# 获取站点名（用于 meta_title）
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get
# → data.site_name
```

### 4h. 自定义 CSS（可选）

当需要微调样式时，可在 section settings 中使用以下字段：

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `custom_css` | `text` (textarea) | 直接写 CSS 代码，作用于当前 section 内部 | `.f-section-py{margin-top:0;padding-bottom:0}` |
| `custom_class` | `text` | 给 section 外层容器添加自定义 CSS class | `"my-custom-section"` |

**使用场景**：
- 调整间距：`custom_css: ".f-section-py{margin-top:0;margin-bottom:0;padding-top:0;padding-bottom:0}"`
- 覆盖颜色：`custom_css: ".f-richtext__title{color:#3A7EC8}"`
- 隐藏元素：`custom_css: ".f-hero__btn{display:none}"`
- 添加 class：`custom_class: "hero-fullscreen"`（可在 theme 的 CSS 中定义 `.hero-fullscreen` 样式）

> ⚠️ `custom_css` 直接写入 `<style>` 标签注入页面。优先使用 schema 的配置项（如 `padding_top`、`color_scheme`），只在配置项无法达到效果时才使用 `custom_css`。

> ⚠️ `custom_class` 的值会附加到 section 外层 `class` 属性，需要 theme 中有对应的 CSS 定义才会生效。

## Step 5: 图片处理

> 🚨 所有 `src: ""` 的 image_picker 字段都必须填充。
> 生图遵循主 Skill 的宿主原生能力 → 用户已选 Provider 规则。文中 yunwu 流水线仅是已有适配器示例，不能强制切换 Provider。

### 4i. 生成图片提示词（推荐，提升相关性）

> 可选步骤。在生图前，根据 description_json 中每个 section 的标题/文案/类型，生成增强的英文提示词。

```bash
node scripts/page/generate-prompts.js temp/_desc.json --title="页面标题" --theme="页面主题"
# → 输出 temp/_page_prompts.json
```

> 🔑 **`--title` 参数至关重要**：标题关键词直接提取为图像主体，确保生图与页面主题强相关。

**v2 改进**：
1. 标题关键词（如 `Drone Warfare` → `drone, warfare`）强制写入每张图的 prompt 最前面
2. 扩展词表：新增军事/科技/医疗/教育/金融/餐饮等领域关键词匹配
3. theme 参数作为补充关键词

**工作原理**：
1. 遍历每个 section，提取标题/副标题/描述文字
2. 提取关键词（名词 + 意象词）
3. 按卡片类型匹配风格/场景/色调
4. 应用差异化视角矩阵（每张图不同视角/构图/灯光）
5. 组合成完整英文提示词，写入 `temp/_page_prompts.json`

> 📌 详细规范 → **[page-diy-prompts.md](./page-diy-prompts.md)**
>
> `build-page.js` 会自动检测 `temp/_page_prompts.json` 是否存在：有则使用增强提示词，无则走 fallback 简单拼接。

### 5a. 一键生成（推荐，使用预置脚本 `build-page.js`）

```bash
# 全流程：扫描 → 智能生图 → 裁切 → 上传 → 回填 → 输出 _page_filled.json
# --theme 指定图片主题关键词，确保 AI 生图与页面主题一致
node scripts/page/build-page.js fill-images temp/_desc.json --upload --theme="页面主题关键词"
```

**内部流程**：
1. 扫描空图片字段
2. AI 批量生图（yunwu, --staggered 全部并发，每张内置 2 次重试 × 150s 超时）
3. 裁切到目标尺寸（Python PIL cropAndCompress，智能主体检测；如 PIL 不可用则跳过裁切）
4. 上传到 WaiMaoYa（`scripts/image/upload-local.js`，group_type=diy；本地生成文件→方式一 base64；**若图片来源为在线 URL 必须用方式二 `img_url` 直传**，见 [upload](../base-images/upload.md)）
5. 回填（使用 schema 目标尺寸）

输出：`temp/_page_filled.json` + `temp/_page_fill_data.json`

### 5b. 渲染 + 提交（一站式）

```bash
# 全流程：生图 → 渲染 → 创建/更新（--theme 确保图片主题一致）
node scripts/page/build-page.js all temp/_desc.json --title="页面标题" --theme="页面主题"

# 跳过生图（已有图片）
node scripts/page/build-page.js all temp/_desc.json --title="标题" --no-images

# 仅渲染
node scripts/page/build-page.js render temp/_page_filled.json

# 仅提交
node scripts/page/build-page.js submit temp/_page_filled.json --title="标题" [--id=873]
```

### 5c. 图片尺寸速查

> ⚠️ image-with-text-1 默认 **5 个子卡片**（item），需 5 组（PC+移动端=10张）。

| 卡片 type | block type | 字段 | 尺寸 |
|-----------|-----------|------|------|
| slider | slider_item | background / mb_background | 1920×900 / 600×480 |
| image-with-text-1 | item | image / mobile_image | 650×650 / 300×300 |
| gallery | image | image | 280×280 |
| rich-text | — | image_1/2/3 | 150×120 |
| image-with-text | — | image / image_2 | 840×1120 |

完整尺寸表见 `scripts/page/build-page.js` 的 `IMAGE_SIZE_MAP`。

### 5d. AI 生图流水线（与模版装修一致）

```
目标尺寸 (targetW × targetH)
  ↓ yunwu.generateStaggered 生成图片 (全部并发，1s 间隔)
  ↓ cropAndCompress 裁切到目标尺寸 (PIL 智能主体检测)
  ↓ webp 输出 → temp/_img/page/
```

> AI 生成尺寸 = 目标尺寸（与模版装修一致）。`cropAndCompress` 处理生成误差。
>
> 🔄 **重试机制**：yunwu worker 每张图失败自动重试 2 次（共 3 次机会），单次 150s 超时。重试 2 次仍失败则丢弃该图。
> 若 generate.js 进程中断，`build-page.js` 会继续使用已生成的文件（不会因部分失败而中断整个流程）。

### 5f. AI 生图失败降级策略

当 AI 生图**全部或大部分失败**时，按以下优先级降级：

| 降级顺序 | 策略 | 说明 |
|:--:|------|------|
| 1 | 已生成文件直接用 | 有即用，不浪费已生成的图片 |
| 2 | 本地图片目录兜底 | 询问用户是否有本地图片文件夹可供匹配 |
| 3 | CDN 占位图 | 用 WaiMaoYa 内置的占位 SVG（如 `/system/placeholder.svg`），后续可替换 |
| 4 | 空 src 保留 | 不上传空图，description_json 中 src 保持 `""`，渲染为灰色占位方块 |

> 🚨 降级后页面仍可创建和访问，只是部分图片为占位符。页面创建后告知用户：「部分图片为占位符，可后续运行 `fill-images` 重新生成」。
>
> 智能建站交付时图片失败的页保留为未完成草稿并继续其他页；占位图/空图不能进入公开导航或被标记为验收通过。

### 5e. 本地图片匹配 + AI 补齐

> 📁 用户指定本地文件夹时，优先从本地匹配。**本地图片不够时必须 AI 补齐，不可留空。**

```bash
# 带本地图片的完整流程（本地匹配 + AI 补齐空缺）
node scripts/page/build-page.js all temp/_desc.json --title="标题" --local-images="<本地图片文件夹>" --theme="主题关键词"
```

**执行逻辑**：
1. 本地匹配：扫描文件夹 → 按尺寸评分匹配 → cropAndCompress 裁切
2. **剩余空图片** → AI 生图补齐（yunwu, --staggered 全部并发）
3. 全部上传 → 全部回填

> 🚨 核心铁律：本地图片数量 < 空图片数量 → **必须 AI 补齐剩余**。禁止只填本地图片、其余留空值。

## Step 6: 渲染 + 提交（推荐使用 build-page.js 一站式）

> 🚨 图片回填后**必须用新 description_json 重新渲染 body_html**。

```bash
# 一站式（推荐）
node scripts/page/build-page.js all temp/_desc.json --title="页面标题"

# 或分步
node scripts/page/build-page.js submit temp/_page_filled.json --title="标题"
```

**手动模式**（需要时需要精细控制）：

```bash
# 渲染
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-liquid-html --data body.json
# body.json → {"page_type":"page","diy_config":{description_json}}
# body_html = content_for_layout + js_code

# 创建
node scripts/proxy/api-call.js POST /api/skill/page/create --data body.json

# 更新（先 info 再 update）
node scripts/proxy/api-call.js POST "/api/skill/page/info?id={id}" → 改字段 → update
```

必填字段：`description_json_status=1`、`description_json`、`body_html`。

提交前再次验证当前会话的 `content-mode/page-template.json` 证据存在且与页面模板装修指令一致；`page/create` 会在 API 客户端层自动阻断无证据模板 payload。

> ⚠️ **template_type 默认空值**：创建或更新页面时，`template_type` 始终使用 `""`（空字符串），除非用户明确指定了模板布局（如 `"page.about-us"`）。不要主动猜测或填充 template_type。

### 6b. 更新已有页面

更新页面与创建不同：**必须先读取现有页面数据，修改后再全量提交**。

```
page/info → 拿到现有 description_json + 其他字段 → 修改 description_json → 重新渲染 → page/update
```

**步骤**：

1. **读取现有页面**
   ```bash
   node scripts/proxy/api-call.js POST "/api/skill/page/info?id={id}"
   ```
   记录：`handle`、`is_title_show`、`meta_is_edit`、`translate_type`、`diy_css` 等现有值。

2. **确定装修模式**：走二段式提交（Step 3），与新建相同

3. **修改 description_json**：在现有 `description_json` 基础上修改，而非从零构建
   - 🔄 复用模式：可指定另一个页面 ID 作为新的 description_json 模板
   - ⭐ 严格模式：可将现有 description_json 替换为某个 sample 模板

4. **图片处理**：扫描现有 description_json 的空图片 → 本地匹配/AI 生图 → 回填
   ```bash
   node scripts/page/build-page.js fill-images temp/_desc.json --upload --theme="主题"
   ```

5. **渲染 + 提交**
   ```bash
   node scripts/page/build-page.js submit temp/_page_filled.json --title="标题" --id={id}
   ```
   > `submit` 命令内部自动：读取页面 info → 保留 handle/is_title_show 等现有值 → 更新

6. **自检**：走 Step 7 完整自检流程（每次生成新的签名预览地址）

> ⚠️ 更新页面时 `handle` 不可变（保持现有值），否则会导致旧 URL 失效。


## Step 7: 验证（自检机制）

> 🚨 页面保存后必须进行自检，不可跳过。

### 7a. 访问页面 + 截图

每次浏览器导航或重测前生成该页的新签名地址：

```bash
node scripts/theme/preview-url.js --path=/pages/<实际handle>
```

> 打开返回的 preview_url，核对实际页面 active 与本次 key。CF 忽略 query 或标记不一致时停止，不改变全店缓存配置。页面业务数据缓存仍按原逻辑自动刷新。

**截图流程**：

1. `screenshot` 截取**全页面**（`fullPage: true`），获取纵向完整视图
2. 逐 section `scrollIntoView` + `screenshot` 单独截图，逐个检查
3. 用 `get_visible_text` 获取所有可见文字，检查内容完整性和语言

### 7b. 视觉质量自检（逐 section 检查）

> 🎯 **目标**：页面看着舒服、高级、待得住——用户说不上具体改了哪，但愿意多看几眼。

检查顺序：先截全页面 + 每个 section 单独截图，然后按五维度逐项检查。

**五维度自检表**：

| 维度 | 检查项 | 标准 | 修复方式 |
|------|--------|------|----------|
| 📏 间距 | section 上下间距 | 疏密有致，留足呼吸空间，不拥挤不松散 | `padding_top`/`padding_bottom`（推荐 40-80px） |
| 📏 间距 | 卡片排列节奏 | 从上往下滑动顺畅自然，节奏均匀 | `item_gap`/`column_gap`/`row_gap` |
| 📏 间距 | 图文留白 | 图片与文字之间有呼吸空间，不贴边 | section padding / 内容区 margin |
| 📏 间距 | 移动端适配 | 手机端间距等比缩放，不跑版 | `item_gap_mobile`/`column_gap_mobile` |
| 🔤 字体 | 标题力度 | 醒目有力，一眼抓住注意力（`h2` 用于主标题） | `heading_size` (`h1`-`h6`) |
| 🔤 字体 | 正文舒适度 | 易读不费眼，行距恰到好处，长文不跳行 | `text_size` (`large`/`medium`) |
| 🔤 字体 | 层级主次 | heading > subheading > description，主次分明 | 检查字号递减 |
| 🔤 字体 | 对比度 | 深底浅字/浅底深字，确保可读 | `text_color` (`black`/`white`) |
| 🎨 色彩 | 色调柔和 | 不刺眼不生硬，整体温润 | `color_scheme`（避免过饱和方案） |
| 🎨 色彩 | 重点突出 | 关键信息（按钮/标题）自然成为视觉重心 | `button_style: f-button--primary` |
| 🎨 色彩 | 辅助低调 | 副标题/描述比标题颜色浅，不抢眼 | 检查 text 层级色差 |
| 🎨 色彩 | 视觉重心 | 页面有明确视觉焦点，不散乱 | 首屏 hero/slider 应是最强视觉区 |
| 🧩 统一性 | 卡片风格 | 所有 section 浑然一体，无拼凑痕迹 | 统一 `color_scheme`/`container`/字体层级 |
| 🧩 统一性 | 配色连贯 | 从头到尾色调不跳跃，像同一套模具 | 所有 section 同色系或互补方案 |
| 🧩 统一性 | 图片风格 | AI 生图主题一致，无突兀感 | 统一 `--theme` prompt |
| 🧩 统一性 | 按钮规范 | 同类型按钮样式一致 | 检查 `button_style` 统一 |
| 🌟 观感 | 首屏冲击力 | 打开第一眼就被吸引 | hero/slider 高质量图 + 感染力标题 |
| 🌟 观感 | 浏览流畅 | 从上到下不停顿、不想跳过 | section 顺序合理，间距节奏好 |
| 🌟 观感 | 高级感 | 不廉价、不拼凑、不模板化 | 间距精调 + 配色统一 + 优质图 |
| 🌟 观感 | 停留意愿 | 看着舒服，愿意多看几眼 | 五维度全部达标即自然达成 |

> 📸 **截图方法**：`screenshot` 全页面 + `scrollIntoView` 逐个 section 截图，对照上表逐项检查。发现问题 → 记录 section 和字段 → 修改 description_json → 更新 → 重新截图对比。

### 7c. 发现问题 → 修复循环

如发现 UI 问题，最多修复 **3 次**，每次修复后重新验证：

```
发现问题 → 修改 description_json → page/update → 浏览器验证（生成新的签名地址并核对 active/key）→ 通过或达到 3 次上限
```

> ⚠️ 每次 page/update 后保存回读，并重新生成该页签名地址验证；不复用旧地址，不用随机参数代替实际页面标记核验。

> 修复完成后**必须**再次显示最终页面 URL。

---

## 🚨 铁律

1. **架构门禁**：`new_` 开头 → 继续，否则退出
2. **卡片限制**：只使用 `section_arr.static`
3. **读 schema/template 再构建**：禁止凭记忆或跨模板瞎猜字段名。每个卡片类型的字段名因模板而异。例如 `image-with-text-2` 在不同模板中可能用 `heading`/`description` 或 `title`/`subtitle`/`text`。**构建前必须读取该模板的实际 JSON 样本**，逐字段对照复制。
4. **lang_params={}**：始终用对象，不用 `[]`
5. **二段式提交（强制，⚠️ 不可跳过）**：每次创建/更新自定义页面，必须先走 Phase 1 确认（3a 信息收集 + 3b 确认计划），用户明确说「确认」后方可 Phase 2 执行。
   3b 必须先做**关键词发散思维**（3b-0），再生成页面画像和 Top 5 匹配。严禁跳过发散直接生成内容。严格模式展示 Top 5 匹配；宽松模式展示卡片组合。禁止跳过任何一段直接执行
6. **入口与模式确定**：用户未明确要求页面内容模板装修 → 退出本工作流并直接 HTML 创建；已明确要求后，说「复用页面 ID xxx」→ 🔄 页面复用，说「宽松」→ 🌴，其余模板子模式默认 ⭐ 严格（从 samples 匹配）
7. **body_html = content_for_layout + js_code**：不丢弃 js_code
8. **所有空图片必须填充**：`src: ""` → 本地匹配或 AI 生图 → 回填，不可跳过。本地图片不够 → AI 补齐缺口
9. **本地图片匹配后裁切**：匹配到的本地图自动裁切到目标尺寸；只有直传模式才原样上传
10. **禁止图片上有文字**：文字由 Liquid 渲染在图片上层，图片自带文字导致重复
11. **禁止图片纯白底色**：必须有色或渐变背景
12. **所有配置项必须填写**：
    - `select` 下拉条：**必须从 options 中选一个值**（取第一个 option 的 value 作为默认），不可留空。
    - `language_input` 输入框：**必须填写值**（`text` 填内容，`lang_params` 填 `{}`），不可留空字符串。
    - `range`：取 default 值。`checkbox`：填 `true`/`false`。`image_picker`：先留 `src:""`，后续填充。
13. **页面创建后必须显示 URL**：生成完成后显示 `{public_url}/pages/{handle}`（public_url 来自 `get-site-base-url` 的 `data.public_url`，禁止写死示例域名）
14. **页面创建后必须自检**：浏览器预览（生成签名地址并核对 active 与本次 key）→ 截全页面 + 逐 section 截图 → 按五维度（间距/字体/色彩/统一性/观感）逐项检查 → 发现问题最多修复 3 次
15. **复用模式源页面校验**：必须确认源页面 `description_json_status=1` 且 `description_json` 非空；否则回退严格模式
16. **template_type 默认空值**：除非用户明确指定，否则 `template_type` 始终传 `""`（空字符串）
17. **AI 生图失败可续办**：保留成功素材和该页草稿，继续其他完整页；占位结果只可本地预览，不作为公开完成页。补图后重新渲染并逐页核验。
18. **🔴 页面隔离（最高优先级）**：每一个自定义页面从**零开始**生成。禁止受前面对话中其他页面内容影响，禁止保留/混入之前页面的关键词、场景、提示词、卡片内容、图片描述。每个页面的关键词解析、发散思维、提示词生成必须基于**当前页面的标题和内容**，完全独立。生成前检查：本次提示词中是否出现了不相关的历史页面词汇（如无人机、公司、WaiMaoYa 等），若有则全部剔除重新生成
19. **渲染预览检查**：通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

---

## 参考

- [Liquid Schema 语法](../theme/liquid/) — basics / schema-basic / schema-items / schema-text / schema-values 等
- [JSON 配置指南](./page-diy-config.md) — schema 类型 → 值格式 + JSON 结构
- [图片提示词规范](./page-diy-prompts.md) — AI 生图提示词生成规则（相关性+差异化视角）
- [陷阱对照表](./page-diy-gotchas.md) — 字段名不一致、blocks vs settings
- [卡片参考](./page-diy-cards.md) — 可用 static 卡片速查
- [图片上传 API](../base-images/upload.md) — `POST /api/skill/base-image/upload`
- [页面概述](../page.md) · [API 文档](api/) · [DIY 布局 API](../diy-layout.md) · [init API](../shop-info/init.md)
- 图片扫描/生图/回填: `scripts/page/build-page.js` （`fill-images` / `all` 命令）
- 图片上传: `scripts/image/upload-local.js`
- AI 生图: `scripts/image-gen/image-client.js` （`genImageBatch` / `genImageBatchStaggered`）+ `scripts/image-gen/prompt-enhancer.js` + `scripts/image-gen/generate.js`
- 示例模板: `docs/page/samples/new_default_theme/` (B2C) / `docs/page/samples/new_default_theme_b2b/` (B2B)

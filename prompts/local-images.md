# 本地图片匹配 — Agent 执行指引

> 当用户在模版装修中指定了本地图片文件夹时，Agent 按此流程执行。

## 📁 方式一：自动匹配 (`--local-images`)

脚本扫描文件夹，自动按评分匹配合适的图片。

```bash
node scripts/theme/decorate-images.js <theme_id> --confirm \
  --local-images="<文件夹路径>" \
  --product="<商品描述>"
```

脚本自动：递归扫描 → 读维度 → 筛选(≥目标尺寸且≤2x面积) → 评分排序 → 裁剪到精确尺寸。

## 📋 方式二：显式映射 (`--image-map`)

用户**精确指定**"某张图 → 某个卡片的某个字段"。

### 第一步：获取任务清单

```bash
node scripts/theme/decorate-images.js <theme_id> --dry-run
```

输出中可见每个任务的关键信息（sectionKey、blockKey、field、目标尺寸）。

### 第二步：编写映射文件

```json
{
  "slideshow-abc123__slide_1__background": "<用户图片目录>/banner1.jpg",
  "slideshow-abc123__slide_1__mb_background": "<用户图片目录>/banner1_mobile.jpg",
  "slideshow-abc123__slide_2__background": "<用户图片目录>/banner2.jpg",
  "image_with_text-xyz789__section__image": "<用户图片目录>/brand_story.jpg"
}
```

> Key 格式: `{sectionKey}__{blockKey或section}__{field}`  
> 移动端图 key 以 `__mb_background` 结尾

### 第三步：运行

```bash
node scripts/theme/decorate-images.js <theme_id> --confirm \
  --image-map="<映射文件.json>" \
  --product="<商品描述>"
```

### 滑块规则

| 指定情况 | 行为 |
|---------|------|
| PC + 移动端都指定 | ✅ 两张独立使用 |
| 只指定 PC | ✅ PC 用指定图，移动端从 PC 自动裁切 |
| 只指定移动端 | ❌ 拒绝（移动端太小，裁不出 PC 大图） |

### 两种方式可同时使用

```bash
node scripts/theme/decorate-images.js <theme_id> --confirm \
  --image-map="explicit.json" \
  --local-images="<用户图片目录>" \
  --product="<商品描述>"
```

优先级: **显式映射 > 自动匹配 > AI 生图**

---

## 🔍 内容相关性审查（宿主视觉优先）

> 🚨 **本地图片匹配必须做内容审查**：`decorate-images.js` 只做机械的尺寸/宽高比评分，
> 不做语义判断。**尺寸合适但内容不相关的图会被错误匹配**（如商品 A 却匹配到
> 无关的图纸、礼盒促销图）。匹配前必须先用当前宿主声明的图片理解能力审查；宿主没有该能力时登记待处理，不自动查找外部 Skill。

### 第一步：批量生成图片描述

运行 `node scripts/theme/describe-local-images.js "<图片文件夹>"` 生成宿主 AI 待处理清单（exit 3）。由当前宿主实际看图，回填每张图的完整路径、sha256 和 description，以及 version=1、engine=host_ai_model、实际 model 名称，再运行 `--results=<结果文件>` 校验。描述使用当前任务/店铺语言，不固定中文。

成功后输出运行时 `temp/_image_descriptions.json`（按完整路径索引；temp 是 Skill 外目录的别名）。不会搜索 see 或其他 Skill 文件夹；当前宿主无法看图时标记待处理，不能用文件名猜描述。

### 第二步：编写映射文件

```json
{
  "slideshow-abc123__slide_1__background": "<用户图片目录>/banner1.jpg",
  "slideshow-abc123__slide_1__mb_background": "<用户图片目录>/banner1_mobile.jpg",
  "slideshow-abc123__slide_2__background": "<用户图片目录>/banner2.jpg",
  "image_with_text-xyz789__section__image": "<用户图片目录>/brand_story.jpg"
}
```

> Key 格式: `{sectionKey}__{blockKey或section}__{field}`  
> 移动端图 key 以 `__mb_background` 结尾

### 第三步：运行

```bash
node scripts/theme/decorate-images.js <theme_id> --confirm \
  --image-map="<映射文件.json>" \
  --product="<商品描述>"
```

### 滑块规则

| 指定情况 | 行为 |
|---------|------|
| PC + 移动端都指定 | ✅ 两张独立使用 |
| 只指定 PC | ✅ PC 用指定图，移动端从 PC 自动裁切 |
| 只指定移动端 | ❌ 拒绝（移动端太小，裁不出 PC 大图） |

### 两种方式可同时使用

```bash
node scripts/theme/decorate-images.js <theme_id> --confirm \
  --image-map="explicit.json" \
  --local-images="<用户图片目录>" \
  --product="<商品描述>"
```

优先级: **显式映射 > 自动匹配 > AI 生图**

---

## 🔍 内容相关性审查（宿主视觉优先）

> 🚨 **本地图片匹配必须做内容审查**：`decorate-images.js` 只做机械的尺寸/宽高比评分，
> 不做语义判断。**尺寸合适但内容不相关的图会被错误匹配**（如商品 A 却匹配到
> 无关的图纸、礼盒促销图）。匹配前必须先用当前宿主声明的图片理解能力审查；宿主没有该能力时，才使用用户已配置的外部视觉适配器。

### 第一步：批量生成图片描述

先运行随包附带的脚本生成任务清单，再由当前宿主 AI 实际看图并提交带图片哈希的结果：

```bash
node scripts/theme/describe-local-images.js "<图片文件夹>"
# 首次退出码 3：等待宿主视觉处理，任务清单写入外部 temp。
node scripts/theme/describe-local-images.js "<图片文件夹>" --results=temp/host-ai-results.json
# 校验通过后输出 temp/_image_descriptions.json = {图片路径: 描述}
```

`describe-local-images.js` 已包含在本 Skill 中，不查找或依赖其他 Skill。结果须符合任务清单规定的 `version/engine/model/jobs` 协议；宿主缺少视觉能力时保持待处理，不按文件名编造描述，不自动寻找外部适配器。

### 第二步：按描述判断相关性（Agent 语义判断）

读取 `temp/_image_descriptions.json`，**排除内容不相关的图**：

| 判断依据 | 示例（商品=<商品描述>） |
|----------|------------------|
| ✅ 相关 | 与商品描述同类的产品图 / 材质细节图 / 使用场景图 |
| ✅ 相关 | 产品包装场景 / 搭配展示 |
| 按业务判断 | 单品特写是否匹配当前商品与卡片用途 |
| ❌ 排除 | 与当前商品或板块目的完全无关的品类 |
| ❌ 排除 | 纯文字截图/Logo 特写（非产品图） |

> ⚠️ 不严格 — "一眼排除"，场景图、相关材质图都可以用。描述含与 `--product`
> 商品描述相关的关键词（类目/材质/使用场景/产品图）视为相关；
> 明确"非产品/无产品/风景/文具/促销图"等视为不相关，排除。

### 第三步：用排除后的图集运行 decorate-images

把排除后仍相关的图片复制到子文件夹（如 `temp/images-ok/`），再执行：

```bash
node scripts/theme/decorate-images.js <theme_id> --confirm \
  --local-images="temp/images-ok" \
  --product="<商品描述>"
```

### 装修后复核（可选）

装修完成后可对 `home.json` 中已填充的图片再次做视觉描述复核，
确认无内容不相关图残留。若是商品原图，仍必须遵循商品参考生图及最终 WebP 加工规则，不能直接投放到装修卡片。

### 辅助扫描

```bash
node scripts/theme/scan-local-images.js "<文件夹>" --min-width=800
# 只列宽度 ≥800 的图(排除小图标)
```

> 💡 尺寸扫描（scan-local-images）+ 内容描述（describe-local-images）双管齐下：
> 前者保证尺寸可用，后者保证内容相关，缺一不可。

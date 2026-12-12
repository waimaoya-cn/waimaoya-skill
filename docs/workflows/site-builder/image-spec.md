> **v4.16图片规则优先**：按[公共图片管线](../../theme/workflow-img.md)先商品原图参考AI生图→精确尺寸WebP→保真压缩→审核；apply-image-spec只消费已审核的独立PC/手机/卡片/封面素材，不再使用首商品原图扩画布。旧文中的扩画布只能理解为生成后审查前的尺寸准备，不能替代AI生图；体积预算为软目标。

# 图片规格规范（rules #88，v6.15，333.txt）

> 适用范围：智能建站与模版装修的图片生成/回填环节。目标：专辑页 Banner、专辑列表卡、博客封面、商品卡比例全部符合规格，保证视觉统一且商品主体不被破坏。

## 一、规格表

| 图片 | PC | Mobile | 来源 |
|------|----|--------|------|
| 商品专辑页 Banner | 最小宽度 1400px；w/h 在 (2,3)（默认 2.5 → 1400×560） | 最小高度 600px；h/w 在 (1,2)（默认 1.25 → 480×600） | 专辑首商品的首张商品图（画布扩展） |
| 商品专辑列表卡（首页 collection-list） | 跟随卡片配置比例（smartlight=4/3 → 800×600）；用户确认不强制 2-3 | 同左 | 专辑首商品的首张商品图（画布扩展） |
| 博客文章封面 | 宽度 1200-1400px；w/h 在 (1.35,2)（默认 16/9 → 1280×720），每篇必有封面 | 同左 | 已有封面 或 采集库 blog_cover/blog_content/hero-banner/section-banner（画布扩展） |
| 商品卡（pcard_image_ratio） | 见下方 3.1/3.2 规则 | 同左 | 抽样商品主图实测 |

## 二、商品卡宽高比规则（333.txt 3.1/3.2）

- 随机抽 10 个商品主图：
  - **3.2**：若抽样图片 API 宽高均 >10（有真实比例数据）→ `pcard_image_ratio = original`（适应图片）。
  - **3.1**：否则下载实测（Pillow）→ 10 张平均 w/h → 从 `1/1, 3/4, 4/3, 16/9, 9/16, 2/1, 1/2` 选最近值（**禁止 original**，如 1:2.1 → 1/2）→ 写入 `config/settings_data.json` 的 `pcard_image_ratio`（枚举 original/1/1/3/4/4/3/16/9/9/16/2/1/1/2）。
- 执行：`node scripts/theme/set-pcard-ratio.js <theme_id>`；结果缓存 `temp/site-builder/img-spec/pcard-ratio.json`。

## 三、智能扩展画布（背景填充 + 不裁剪）

执行前遵循宿主图片工具规则与本次实际用户授权；下列本地脚本是能力说明，不自动代表允许使用。若宿主默认要求 AI 编辑，本地等比缩放/扩画布方式应按 [详细确认规范](./detailed-confirmation.md) 提前明确进入第一段方案；已授权时直接继续，不重复确认。下文历史“用户确认”不是当前会话的授权证据。

- 脚本：`python scripts/theme/extend-canvas.py --input=<url|file> --target-ratio=2.5 --min-width=1400 --min-height=560 --orient=landscape|portrait --out=<file>`
  - `orient=landscape`：w/h = target_ratio；`portrait`：h/w = target_ratio。
- 背景策略（用户确认：背景填充+不裁剪；**v6.30.1 修复**）：
  1. 最外 1-2px 边框 + 边缘条带按 `//4` 容差分桶取**众数**，占比 ≥0.35 → 返回**桶内真实均值代表色**纯色填充（纯白=255，**禁止均值/16 级粗桶导致白底变灰**）；
  2. 全图细桶（`//4`）主色占比 >0.35 → 桶内真实均值代表色填充；
  3. 复杂背景 → 源图拉伸+高斯模糊作底（无接缝），清晰源图居中叠上。
- 全程等比例 contain、不裁剪，商品主体永不被切；输出 PNG/WebP(82)。
- 可行性：Pillow 即可完成（无 AI 依赖）；AI 主体识别智能裁剪列为后续增强。

## 四、编排与触发

- 编排：`node scripts/builder/apply-image-spec.js <theme_id> [--collections=448,...] [--blog=576,...]`
  - 生成并上传：专辑 PC/手机 Banner（`product-collection/update` 回填 image/image_h5 及宽高比）、首页列表卡 item_image（home.json）、博客封面（`blog-article/update` 全量字段，规则 #86）。
  - 缓存：`temp/site-builder/img-spec/cache.json`（源图 hash + 规格 key + **算法版本盐 `SPEC_ALGO_VERSION`**），重跑不重复生成；脚本算法升级后旧缓存自动失效，避免复用坏图。
- 触发点：专辑创建/商品绑定后、博客创建后、模版装修 verify 之后（qa-rendered-visual 之前）、发布前复查。
- 验收：专辑 Banner PC≥1400 且 w/h∈(2,3)、手机≥600 且 h/w∈(1,2)；列表卡比例=卡片配置；博客封面 1200-1400 且 w/h∈(1.35,2)、每篇非空且宽高比已回填；`pcard_image_ratio` 已按 3.1/3.2 配置。

## v6.44 执行时机与硬门禁（防「封面尺寸/来源错误」复发）

- **必须执行**：专辑创建+商品绑定后准备图片；阶段5取得本次新theme_id后首次运行 `node scripts/builder/apply-image-spec.js <theme_id>`（取各专辑首商品首图，本机 Pillow 扩展生成 PC 1400×560 / 手机 480×600 / 列表卡 800×600，上传并全字段回填 image/image_h5 与宽高比）；**禁止手工填 Banner 尺寸、禁止复用装修图作 Banner**。
- **硬门禁**：装修后与发布前各运行 `node scripts/theme/check-image-spec.js <theme_id>`——PC image 非空且 width≥1400 且 w/h∈(2,3)（容差 ±0.1）；手机 image_h5 非空且 height≥600 且 h/w∈(1,2)（容差 ±0.1）；任一违规 exit 2。已接入 site-builder-preflight --stage=5/6 与 acceptance 必跑清单。
- **注意**：`product-collection/update` 为整表覆盖，apply-image-spec 回填必须全字段回传（v6.44 已修复，避免清空 template_type 等字段）；图片相对路径按 shop.baseImageUrl（/media）解析。

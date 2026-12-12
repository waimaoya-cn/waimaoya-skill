# 图片处理公共管线：独立装修与智能建站

两种入口共用 scripts/theme/decoration-policy.js。独立装修默认 temp/theme-decoration/<theme_id>/decoration-assets.json；建站显式 --assets=<本轮temp/site-builder/decoration-assets.json>。不根据旧build-context是否存在猜入口，不在Skill根目录产生任务文件。

## 1. 先定义用途和真实来源

扫描全部section与blocks、header/footer、页面DIY、CSS背景、srcset/picture和手机字段。只规划本轮实际要用的图，不为填样例制造工厂、客户、证书、评价或产品功能。图片需求量按卡片承载计算，可分批/限并发，不能按“最多30张”从尾部静默丢需求。

商品作为装修视觉时：先看真实商品原图→以图作参考AI生成适配场景/构图→核对形状/颜色/材质/结构/配件/比例。不直接用商品原图，不把裁剪、扩画布、改后缀、压缩当作生图。普通商品详情主图/商品网格/Feed保留真实商品摄影；不得为装修改坏原始商品资产。商品卡若另制营销图仍遵守参考生图。

工厂/人员/证书等事实证明只能用商家可公开真实材料；不能生成后称本店真实证据。无可靠素材时相关模块暂不展示或草稿待办，不能用参考站图冒充。商家授权的非商品原图和有授权图库按实际用途使用。例图/采集素材只可用于已明确的内部参考，不自动作为正式交付回退。

**前台来源文案铁律**：AI 生成/编辑图片不得在标题、正文、图注、`alt`、`title`、Meta、JSON-LD、模板字段或图片水印中写 `AI-generated`、`AI 生成插图` 等来源说明。`alt` 仍客观描述画面主体/用途，纯装饰图才留空；内部模型、prompt、参考图与 hash 继续留证。禁止通过去掉来源标签把 AI 工厂/证书/检测/案例图冒充真实证据，完整规则见 [AI 图片前台文案与证据边界](./public-ai-image-copy.md)。

宿主原生生图/识图优先；不可用时仅用用户已配置的Provider，不能按Agent名称猜能力或强制qwen。产品参考生图请求必须实际传参考图，不只在文字prompt中描述“像某商品”。小图标可用有许可的语义图标，无需伪造写实照片；图片文件也按下节WebP规范，纯HTML/CSS/字体图标不是图片文件。

## 2. 所有新使用图片：真实WebP与保真压缩

本轮新增/替换并用于网站的图片，包括首页/各模板、横幅、专辑营销卡、页面、博客、Logo及透明图片，一律转换为真正WebP并适度压缩；不是只改文件名。原始来源和AI输出留在temp用于审查，不覆盖原件。未授权改动的旧商品库不借机全库重写，发现旧格式列范围说明。

```bash
node scripts/theme/optimize-webp.js --input=<本地原图或AI输出> --out=<temp中新文件.webp> --max-width=1600 --target-kb=200
node scripts/theme/optimize-webp.js --input=<AI原始输出> --out=<temp中精确槽位.webp> --width=1400 --height=560 --target-kb=200
node scripts/theme/optimize-webp.js --input=<Logo或文字细线图> --out=<temp中新文件.webp> --lossless
```

输入只接受本地文件；授权远程素材需要格式转换时先按安全下载流程保存temp，此“必须加工”的场景覆盖upload文档中URL直传优先规则。脚本依赖Python/Pillow-WebP，使用PYTHON_BIN/PYTHON或系统python3/python，不写死安装路径。编码器缺失只记图片依赖并继续独立工作，不上传原PNG/JPG兜底。

默认不放大、不拉伸、不静默裁掉主体；尺寸按实际显示槽位和像素密度规划，PC/手机Hero独立构图。需要精确cover裁切时显式使用--width与--height，两项齐全、不能与max尺寸混用；脚本不放大，源图不足须重新生成足够尺寸。该裁切与WebP在同一次加工内完成，优化报告input_sha256仍绑定AI原始输出；实际看图确认居中裁切未损主体；后续上传不再偷偷二次压缩已审核图片。已有WebP不代表已经优化，仍解码检查尺寸、质量和体积；优先复用已审核的相同hash，避免反复有损编码。

WebP编码按80/85/90/95候选、RGB误差/alpha保留检查筛选；无法保真则无损。PSNR只是编码护栏，不证明人眼质量。Logo/证书文字/细线/敏感商品细节优先无损或高质量，保留透明通道和ICC、处理EXIF方向，去非必需隐私元数据。动画不得静默取首帧，须显式采用保留动画WebP流程或经授权换静态图。

图片大小是软预算：大横幅通常先以200KB量级、普通卡/封面100KB量级尝试；超预算先检查多余尺寸/元数据，不为过门禁把细节压糊。仍需更大时留原因、实际视觉对比和性能影响。不能保证每张WebP都比源PNG小；质量优先。生成 sidecar .webp.json 记录解码、尺寸、输入/输出hash、体积、质量与需视觉审核。

## 3. 素材回执（上传前）

decoration-assets.json: version=1、theme_id、language（店铺默认语言）、assets[]；建站另带 build_id，独立装修可带 task_ref。每项：
slot、origin、output_file（相对清单目录）、output_sha256、optimization_file、review_file。
slot：theme:<sectionKey>/<blockKey或section>/<field>；专辑规格为 collection:<id>:banner-pc/banner-mb/card；博客封面为 blog:<id>:cover。
origin：product_reference / ai_generated / business_original / licensed / icon。后三类带source_ref。没有图片的局部任务assets=[]并解释no_assets_reason。

review_file：model（实际审核模型）、approved=true、output_sha256、realistic=true、facts_preserved=true、no_ai_origin_label=true，另记真实比对结果；`product_reference`/`ai_generated` 还必须 `used_as_business_evidence=false`，确认未作为工厂/证书/检测/案例等事实证据。商品图额外 product_ids[]、references[]（path/sha256）、generation_file；生成回执含 type=reference_image_generation、model、task_ref、prompt、references、output_sha256（AI原始输出hash，须与优化报告input_sha256一致；精确槽位裁切使用上述同一次WebP加工，不在两者间插入无留证加工或伪造hash）。

decoration-policy 检查当前主题、文件/哈希、真实WebP头与解码优化报告、参考生成和视觉审核留证。以上来源证据只用于内部审核，不得回填前台文案。文件存在不证明商家事实或图片逼真，Agent必须实际看图，并拒绝图片像素内的 AI 来源水印。格式转换不等于AI生图。

## 4. 执行与续跑

decorate-images --dry-run先扫描需求；无素材清单时返回3并输出decoration-image-tasks.json。Agent完成参考生图、尺寸适配、WebP和审核后，使用原theme_id和--assets续跑。apply-image-spec只上传已审核且尺寸正确的独立PC/手机/卡片/封面WebP，不再取首商品图扩画布、不随机抓参考站图。

两种入口的图片上传启用WAI_MAO_YA_ACTIVE_WORKFLOW=site-builder或theme-decoration。直接API/其他图片写脚本也须携带该会话内环境值，结束后恢复原值，不全局设置。API客户端对该范围的base-image/upload拦截非WebP字节、假后缀和未核验URL直传；未知上传入口不能宣称被统一拦截，最终仍审查全部实际绑定图片与前台加载。

--images-only仍只改图片、不改数据/配色/正文；--section保持局部范围。改变商品/素材/模板后只失效受影响槽位与hash，禁止清空整个缓存或重建主题。所有线上写入照常遵循授权、缓存、API与回读门禁。

## 5. 收口

真实加载每个使用位置，核对webp解码/Content-Type、200、无破图、srcset和手机图、透明边缘、可读文字及主体细节；图片实际尺寸与字段回填一致。运行 `public-image-copy-policy.js` 扫描公共提交内容，最终 `check-delivery-review.js` 扫描三端 DOM 并由视觉审核确认像素内无来源水印。按responsive-qa三端视觉检查、修复后复验。样例未替换、原商品图直贴、伪证书、AI 来源标签、明显失真、假WebP或未审图不能通过。

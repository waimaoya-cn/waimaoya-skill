# 价格筛选策略与系统原生 price filter

> 铁律 #120：价格禁止进入属性总表 / 商品 tag / 商品附加属性 / 专辑侧栏 tag 过滤；价格过滤一律使用系统原生 price filter（价格与货币相关，不应固化为属性）。

## 先确认是否需要价格筛选

价格不得混入属性总表、商品tag、商品附加属性或专辑tag筛选。方案需要价格筛选时，必须使用系统原生price filter；不能为了让门禁通过而给询盘目录额外开启价格功能。

- 明确方案要求价格筛选，或真实商品价格组件显示价格内容：原生price必须启用。
- 明确的询盘目录方案不需要价格筛选，且当前主题真实渲染的商品价格组件为空：允许原生price关闭；其他价格属性/tag限制仍全部检查。
- 策略、来源、主题或渲染证据未知/缺失/不一致：不授予省略例外。原生price关闭时阻断并说明需补哪些证据；原生price已启用时保留策略未知提示。读取原生状态失败必须报告失败，不能当作已启用。

将当前已确认决策记录在会话 `site-builder/price-filter-policy.json`，或用 `--price-policy=<file>` 指定：`mode: "inquiry_catalog"`、`native_price_filter: false`；需要价格过滤时写true。`plan_basis`保留已确认方案和授权来源的 `{file, sha256}`，不得修改原批准文件来迎合检查。`rendered`记录本次主题ID、`observed_at`和真实HTML样本 `{kind: "collection", file, sha256}`；可附首页样本。读取并校验每个来源hash，以WaiMaoYa原生 `f-product-prices` 中实际渲染内容核对价格可见性；缺少该组件的其他主题不能据空白文本推断无价格，应补适合该主题的可靠验证。样本必须来自当前预览；价格配置或相关主题内容改变后重新获取，不能复用历史截图作为完成证据。

店铺类型或“B2B”名称本身不构成省略依据。可用官方价格配置辅助核对：B2B `shopb2b/get.show_price=2` 表示隐藏；B2C屏蔽价格插件需区分全部隐藏与仅游客隐藏。配置必须与实际呈现及确认方案一致，登录后显示价格不能误称全站无价格。上述证据只影响此项质量判定，不改变API权限、发布授权、其他门禁或阶段状态。

`display_source` 必须明确填写 `"shopb2b"` 或 `"blockprice"`，脚本据此实时只读对应官方配置；该字段不触发插件开通或设置变更。未识别的来源返回策略未知，不能作为隐藏价格的证据。

## 已确认需要时的三步工作流

1. 查看可选筛选条件：`GET /api/skill/product-collection/get-all-filter-attr` → `data` 为 `[price, vendor, availability]`（系统仅支持这 3 个）。
2. 查看当前已启用：`GET /api/skill/product-collection/get-current-filter-attr`。
3. 保存启用：`POST /api/skill/product-collection/set-current-filter-attr`，body `{"filter_attrs":[{"Label":"Price","key":"price"},{"Label":"Vendor","key":"vendor"}]}`。

## 注意事项

- `filter_attrs` 为全量覆盖：未传入的条件会被关闭，保存前先 get-current 确认。
- 专辑侧栏的价格区间由系统按当前货币动态渲染，禁止在属性管线中创建 Price/Price Range 属性或价格 tag。
- 门禁：`node scripts/theme/check-attribute-policy.js <theme_id>`（已接入 preflight 2b/4/6 与 check-build-gates），违反即 exit 2。

## 参考

- docs/collections/filter-all.md / filter-current.md / filter-save.md

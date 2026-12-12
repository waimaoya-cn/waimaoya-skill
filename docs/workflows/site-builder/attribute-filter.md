# 商品属性过滤体系（rules #91，v6.18，444/555.txt）

> 适用范围：智能建站的标配步骤（默认执行）。目标：从商品数据中分析出适合**属性过滤**的角度（如 Color / Material / Usage & Scene / Primary Feature / Season / Brand 等），建立商品属性库 + 打标签 + 启用附加属性（prodattr），并在专辑页侧栏渲染「按标签筛选」，让访客能按属性筛选商品。
> **v6.31 三铁律**：① 商品属性以真实有效维度为准，4个只是建议（`build-attribute-master.js --min-attributes=4`，实际不足时使用 `--min-attributes=1` 等明确阈值并在 plan.md 说明，不编造值）；② 与专辑（菜单）高度重合的属性自动丢弃（值集与专辑名严格匹配率 ≥50%，如本站 Tent Type）；③ 颜色属性统一命名 **Color**（电商标准），商品附加属性与侧栏筛选均用 Color，禁止沿用上次建站的 Finish Color 等变体（每次建站属性维度/命名从零按本次数据分析）。
> **v6.35/v6.36 大类拆分**：全站按一级菜单划分大类（≤5），**每个大类一张属性总表 + 一个专辑模板文件**（首类 `collection.json`，其余 `collection.<key>.json`），各专辑通过 `template_type` 绑定本大类布局，显示本类专属侧栏过滤；模板文件用 add-template-file 复制生成、`sync-collection-templates.js` 同步（rules #95）。
> **v6.37 汇总商品属性表**：各大类属性总表合并为一张「汇总商品属性表」（attribute-master.merged.json）——**tag 与商品附加属性统一基于汇总表生成**（先合并 → 基于汇总表打 tag/建附加属性 → 商品更新回填 tags+productattr_info）；各大类独立总表保留用于大类侧栏过滤。

## 一、流程（严格顺序，幂等可重跑）

按 [阶段依赖](./stage-dependencies.md)：方案确认之后，阶段2b/4只执行第1–2步的数据准备/关联与 `check-attribute-policy.js --scope=data`。第3–5步的模板同步、过滤和浏览器实测等阶段5取得真实新theme_id后执行；未执行不标记主题呈现已完成。

1. **大类划分 + 属性总表生成（v6.35 逐类）**：`node scripts/builder/define-categories.js` 按头部一级菜单划分大类（≤5，产物 `categories.json`）；再逐类 `node scripts/builder/build-attribute-master.js [--category=<key>]`（先由 AI 分析本大类商品数据产出 `attribute-draft.<key>.json`，再机械校验）→ 输出 `attribute-master.json`（带 --category 时 `attribute-master.<key>.json`）。
2. **商品标签 + 附加属性差异合并（统一tag-plan，不重复逐类与汇总两套写入）**：颜色子项无法解析为 hex 的数量 **≥2 → 用 default；≤1 → 用 color 且该 filter 块放 block_order 首位**；用 color 前自动补齐 `settings_data.json` 的 `product_colors`（仅补缺失项，避免大小写重复）→ 发布主题 → 刷新缓存 → 抓专辑页 HTML 验证 hex 注入（如 `background-color: #b5a642`），**未注入则回退 default**；其余属性 default；filtergroup = [{title, id(tagId), lang_params}]，`id` 必须是商品实际挂的 tag id。
5. **浏览器实测**：打开**每个大类**任一专辑页预览，打开侧栏（`.f-sidebar--open`），点击某个属性值（点勾选框 SVG 图标区域）→ URL 出现 `filter_tag[]=<tagId>` → 商品列表按标签过滤（数量下降且 >0）。实测要点：checkbox 为 display:none，主题 JS 对 label 点击 preventDefault，需点击勾选框图标本身或直接用 URL `?filter_tag[]=<id>` 验证后端过滤。

## 二、机械校验规则（build-attribute-master）

### 无多值属性时的证据例外

只有本次真实完整商品范围内，所有已规划属性均不足两个有效值时，才可省略该模板的属性filter块；不得制造值、插入空filter或用主观skip标记代替。`check-collection-layout.js` 在缺filter时回读该scope全部专辑商品成员、每个商品的tagIds/collectionIds以及完整tag目录，与`categories.json`、`attribute-master.merged.json`的assignments和`tag-plan.json`逐项核对。商品缺失、分页不完整、计划缺失、tag映射/关联冲突或任何属性实际具有多个值，都不能取得例外；已有但不完整的filter仍照旧失败。

例外仅调整“无可筛选多值时必须有属性filter”的质量断言；四列、固定侧栏、横幅、template_type、图片、语言、其他原生筛选与真实QA规则保持。报告列出fresh-read证据及`permissionEffect:none`，不赋予API写入、发布或权限豁免。无需新造筛选属性；后续商品/标签改变时重新回读，出现多值即恢复filter要求。

- 每属性值数量 ≤20（过多合并/截断）；属性覆盖商品数 ≥2（单商品属性不建）；值 ≤1 个的属性删除。
- 商品赋值后 tags 与 productattr_info 双写：tag 用于专辑页 filter（filter_tag[] 按 tag id 过滤），productattr_info 用于商品详情附加属性展示。
- 属性维度示例（按行业动态生成，**禁止写死**）：灯具=Type/Color/Room & Application/Material/Brand；假发=Hair Type/Length/Color/Density；手表=Movement/Case Size/Strap Material/Band Color；户外露营=Tent Type（**若与专辑重合则丢弃**）/Color/Usage & Scene/Material & Fabric/Primary Feature。颜色属性统一命名 **Color**。

## 三、数据结构

`attribute-master.json`：
```json
{
  "generatedAt": "...",
  "attributes": [
    { "name": "Type", "values": [
      { "value": "Pendant", "count": 11, "tagTitle": "pendant", "itemId": 105, "tagId": 494 }
    ] }
  ],
  "assignments": [
    { "productId": 7749, "title": "...", "attributes": { "Type": "Wall", "Color": "Silver", "Room & Application": ["Kitchen","Outdoor"], "Brand": "Davey Lighting" } }
  ]
}
```

## 二·五、属性最少数量与专辑重合丢弃（v6.31）

- **属性数量**：基于实际有效属性设置--min-attributes，不为默认阈值编造维度。完全无差异时将attributes模块标不适用并说明，仍保留适用的原生过滤与产品信息。
- **专辑（菜单）重合属性自动丢弃**：读取当前活跃专辑标题，归一化后与属性值集做**严格匹配**（值的全部 token 出现在某专辑名 token 集，前缀容差，token 长度 ≥3）；匹配率 ≥50% → 整个属性丢弃并记录 `overlapDropped`（例：Tent Type 值集与 11 个专辑几乎一一对应 → 丢弃；Usage & Scene / Material & Fabric / Primary Feature 等跨专辑维度保留）。
- **颜色属性统一命名 Color**：商品附加属性与专辑侧栏筛选一律使用 `Color`（电商标准），禁止沿用上次建站的 `Finish Color` 等变体；每次建站属性维度/命名从零按本次数据分析（#72/#91 上下文隔离）。
- **旧属性组清理**：默认保留非本轮属性；脚本不再接受广泛prune作为建站操作。需要清理时核实对象归属，单独生成精确删除方案。

## 三·五、安全与效率加固（v6.19）

- **更新前快照**：apply-product-attributes 会对每个商品在更新前写入 `temp/site-builder/backup/attr-products/<id>.json`（仅首次写入，保留原始态），异常时可回滚恢复。
- **--dry-run**：先跑 `node scripts/builder/apply-product-attributes.js --scope=data --dry-run` 只读计算（将创建的属性/属性值/tag、将更新的商品数、前置错误），确认后再去掉参数执行。
- **--concurrency=N（默认 4）**：商品更新并发，与架构 api-batch 并发约束对齐；API 统一重试（默认 3 次 500ms 退避，`--retries=N` 覆盖）。
- **商品分页**：按 total 全量分页（`--limit=N` 可限量试跑），避免漏处理大店铺商品。
- **filter 重建加固**：apply-collection-filters 未传 `--collections` 时动态拉取店铺全部专辑（不再硬编码）；只替换 filter 块、保留模板中其他类型块；运行前守卫校验 master 缺 tagId 会报错提示先跑 apply-product-attributes。

## 三·六、tag差异合并与color判定

- **保留与差异合并**：不因原tag可能不准就全店删除。统一AI方案，逐对象读取、归并、保存、回读；一致则跳过。
- **tag 来源与上限**：商品 tag 必须来自属性总表（master.values）；每商品 ≤10 个、优先 ≤6 个，低权重去掉；权重仅用于排序选择（tag API 无权重字段），相关性硬约束（不硬凑无关 tag），均匀仅作软目标（同权重下覆盖少的优先）。
- **首字母大写（v6.34）**：属性名/属性值/商品 tag/商品附加属性/侧栏 filter 一律首字母大写（sentence case：首字符大写、其余不变，如 Coyote brown / Grey / Cotton Canvas / T-C）；tag 记录因平台强制小写，前台展示以 sentence-case 文案为准。
- **color 判定（v6.34 色块硬要求）**：Color 属性**必须以色块显示**——内置色表（含 coyote brown/ranger green/od green/multicam）+ product_colors 自动补齐全部 hex → `design_filtergroup=color` 且置 block_order 首位；**先写入 collection.json 的 color design 再发布 → 抓专辑页 HTML 验证 hex 注入**；仅当确实无法解析且 ≥2 色才兜底 default。
- **product_colors 格式铁律（v6.55）**：模版全局配置「颜色调色板/自定义颜色」`settings_data.json → current.product_colors` 每条必须为 `名称: 色值,`（**英文逗号结尾，含末条**），与全局配置编辑器格式一致；写入逻辑用 `entries.map(([k,v]) => k + ': ' + v + ',').join('\r\n')`，解析器兼容尾逗号。
- **hex 注入验证**：color 模式下必须「补齐 product_colors → publish-theme → reflush-shop-cache → 抓专辑页 HTML 抽查 hex」，未注入回退 default（防主题片段作用域不可达）。
- **片段修复经验（2026-08-13 实测）**：主题二次开发片段 `snippets/collection-sidebar_tag_fiter.liquid` 的 color 匹配存在大小写 bug（colors 已 downcase 而 tag.title 未 downcase，导致 hex 永不注入）——修复为 `{% assign _tag = tag.title | strip | downcase %}` 后 hex 正常注入；**二次开发文件通过 save-file-content 修改是生效的**（开发树文件参与线上渲染），原「编辑 liquid 不生效」的边界结论作废。
- **逻辑检查修复（2026-08-13）**：① apply-collection-filters 的 filter 值统计口径改为**优先按 tag-plan 实际 tags 统计**（存在 tag-plan.json 时），保证 filter 显示值与点击过滤结果一致（原按 assignment 统计会漏 keyword 加分 tag，如 Type::Table 2→5）；② fetchHtml 支持 https 双协议、origin 从 config.url 解析（移除写死域名）；③ apply-product-attributes有无tag-plan均默认合并旧tag，避免误删商家关联；④ build-tag-plan 的 weight=100 strong tag 也受 maxTags 截断（防超限）。

## 三·七、规格属性参与 tag 与附加属性（v6.21）

- **规格数据源**：`product/list` 的 `options` 字段（含 name/items 数组），无需逐个 info；多值规格（items 数组）全部参与。
- **规格名映射**：小写含 `finish/color/colour` → 总表中颜色类属性（**优先精确名 Color**）；否则精确/包含匹配现有总表属性名；无映射（如 Glass/Mounting/Cable Option）忽略，不新建属性维度。
- **规格值归一化匹配**：先精确 → 再总表值短语包含（词边界）→ 去修饰词（galvanised/polished/weathered/satin/antique/rusty/matte/matt/natural white/black red 等）后重试；一个规格值最多命中一个总表值（取最长），多规格值命中同一总表值去重；未命中忽略（不扩展总表）。示例：Galvanised Silver→Silver、Weathered/Polished/Satin Brass→Brass、Natural White→Natural、Polished Aluminium→Aluminium、Black Red→Black；Chrome/Seaweed/Putty Grey/Olive Green/Rusty Red 等忽略。
- **数量限制**：规格 tag 标记 `spec=true`、weight=100，**不计入非规格 ≤10/≤6 限制**；但规格 tag **自身 ≤8 个**（`--spec-max-tags=8`，超出按出现顺序裁剪并记录 specDropped，防变体过多撑爆）。
- **多值合并**：`productattr` 的映射属性值 = assignment 值 ∪ 规格命中值（去重），多值写入 `productattr_info.item_ids` 数组（现成支持）。
- **统计显示**：tag-plan stats 输出 specMaxTags/specProducts/specMaxPerProduct/specDroppedTotal/specTotal/specHits（各规格值命中分布），供数量核验。

## 三·八、条件开启专辑规格主图插件（v6.22，collvariantimage）

- **触发条件（两项同时成立）**：① 属性总表（attribute-master.json）含颜色类属性（属性名含 color/colour，或属性值可经内置色表解析为 hex）；② 主题 `templates/collection.json` 存在 `design_filtergroup=color` 的「按标签筛选」filter 块。
- **执行**：`node scripts/builder/enable-collvariantimage.js <theme_id>`——调用 `addons-collvariantimage/set` 将 `status=1`、`url_image_status=1`、`variant_image_status=1` 全开，随后 `get` 回读断言三项均为 1（失败 exit 2）；`--dry-run` 只读判断不写。
- **跳过**：条件不成立（缺颜色属性或缺 color filter）打印原因 exit 0；插件未安装跳过记录（同 prodattr）。
- **效果**：url_image_status 开启后专辑页支持 `?mycolor=值` URL 参数按颜色规格图切换；variant_image_status 开启后多规格商品列表底部显示规格图/色卡切换块，点击切换图片且进详情页自动选中对应规格。

## 三·九、逻辑审查修复（v6.23）

- **productattr 一致性**：build-tag-plan 的 productattr 只保留属性总表（master.values）中存在的值（单商品颜色如 Red/Maroon 因覆盖≥2 规则被过滤，plan 不再含虚假值）；缺失项从 17→0，落库与 plan 完全一致。
- **album 商品分页**：apply-collection-filters 拉取专辑商品改为分页（pageSize=200 循环至 total），避免 >200 商品漏统计。
- **HTML 验证稳健性**：fetchHtml 增加 HTTP 状态码 2xx 检查（404/5xx 视为抓取失败而非 hex 未注入）；专辑 handle 从 active 专辑列表取第一个非空值（移除写死的 pendant-ceiling-lights 兜底），全部为空时跳过验证并告警（不误回退 default）。
- **商品缺失告警**：apply-product-attributes 增加"assignment 有但商品列表不存在"的告警（数据一致性审计）。
- **删除/写入未知结果**：先回读核实实际状态，不默认重发同一写请求。
- **审计可见性**：build-attribute-master 输出被过滤单商品值清单（droppedValueCount/droppedValueSample）。
- **效率**：build-tag-plan 用 Map 预构建 assignMap（消除 O(n²) find）；确认 product/list 与 product/info 字段不一致（variants/options/tagIds），**必须用 info 全量更新**（勿用 list 省 API，会丢数据）。

## 三·十、规格值自动扩展总表与专辑挂载（v6.24）

- **规格值自动扩展**：build-tag-plan 对未命中属性总表的规格值（如 Seaweed/Chrome/Weathered/Putty Grey/Olive Green），若跨商品覆盖 ≥2 则自动追加到对应属性 values（tagTitle 一律小写）并写回 master，apply-product-attributes 自动建 tag/属性值回填；color 判定同步补充扩展色值 hex（chrome/seaweed/weathered/putty grey/olive green），保持 color 模式不退化。示例：商品 7707（Finish=Seaweed/Coral/Natural）tag 现含 seaweed、productattr Color=[Coral,Seaweed,Natural]。
- **专辑挂载**：Lampshade 类商品（无对应专辑时）创建「Lampshades」手动专辑（handle 查重 lampshades）并挂载全部相关商品，加入 Header/Footer 菜单（url_type=2、url_value=/collections/lampshades）；apply-collection-filters 需把新专辑并入活跃专辑集合。
- **tag 小写铁律**：商品 tag 必须全部小写（tagTitle=值小写）；校验：product-tag/list 全量检查无大写。

## 三·十一、多语言翻译接入（v6.26）

- **检测（实际 API）**：`init.addons` 含 `language` 插件 → `POST /api/skill/base/get-shop-languages` 获取 `shop_base_language_code` 与 `shop_language_list`；待翻译语言 = 语言列表排除基础语言（**语言以 get-shop-languages 实际返回为准，禁止照抄文档示例**；当前店铺 en 基础 + cn/ko）。
- **翻译数据文件**：`temp/site-builder/attribute-translations.json`（AI 生成）：`{attributes:{属性名:{cn,ko}}, values:{值:{en,cn,ko}}}`；支持 `--translate-file=<path>` 覆盖；文件缺失时输出待翻译清单、跳过回填不阻断主流程。
- **prodattr 回填**：`attr-create` 传 `languages`（仅待翻译语言）、已有属性缺翻译用 `attr-update` 补、`items-save-all` items 传 `languages`、已有子项缺翻译用 `items-save` 补（当前 5 属性 + 51 子项 languages 均含 cn/ko）。
- **filter 回填（用户口径）**：`settings.title.lang_params` = 翻译语言（**不含基础语言**，如 `{"cn":"饰面颜色","ko":"마감 색상"}`）；`filtergroup[].lang_params` = 基础语言 en（原文）+ 翻译语言（如 `{"en":"Brass","cn":"黄铜","ko":"황동"}`）；翻译缺失语言跳过。
- **验证**：无头 Chrome 渲染 `/cn`、`/ko` 语言路径确认 filter 标题/子项与商品页附加属性显示翻译（cn：饰面颜色/黄铜/海草绿；ko：마감 색상/황동）。

## 三·十二、Brand 品牌来源铁律（v6.27）

- **Brand 唯一合法来源 = 商品 `vendor` 字段**（或用户明确提供的品牌清单）；禁止从标题/描述/规格/采集站素材臆造品牌（用户铁律：品牌不能乱写，需要精准数据）。
- **无 vendor（空）**：不建立 Brand 属性、不打 Brand tag、不写入 productattr。
- **机械校验**：`node scripts/builder/verify-brand-source.js <theme_id>` 在 build-attribute-master 之后、build-tag-plan 之前运行——逐 assignment 校验 Brand == 商品 vendor（大小写不敏感、trim），不一致/无 vendor 自动剔除（写回 master + 告警）；Brand 属性整体无有效值则从 master 移除；`--dry-run` 只读预览。
- **vendor 原文为准**：大小写/拼写差异以 vendor 原文为准（tag 小写仅用于 tagTitle，不改 vendor 显示值）。
- 当前灯具站：112 商品 vendor（Pooky Lighting 59 / Davey Lighting 28 / Original BTC 25）与 master Brand 100% 一致，校验 0 剔除。

## 三·十三、大类拆分与多专辑模板（v6.35/v6.36，rules #95）

- **大类划分**：`define-categories.js` 按头部一级菜单（url_type=2 专辑）划分大类（≤5），其全部子孙专辑归入同一大类；未挂菜单专辑按商品重叠归属；产物 `categories.json`（categories[].key/title/template_type/collectionIds + productCategoryMap）。
- **每大类一张属性总表**：build-attribute-master / build-tag-plan / apply-product-attributes / apply-collection-filters 均支持 `--category=<key>`；master/tag-plan 按 `.{key}.json` 隔离；商品按 productCategoryMap 归属大类，用对应总表打 tag / 写附加属性。
- **每大类一个专辑模板文件**：首类 `templates/collection.json`（template_type=collection）；其余 `templates/collection.<key>.json`（如 collection.backpacks.json / collection.sleep.json / collection.camp-gear.json），通过 **add-template-file API**（`theme-liquid/add-template-file`，source=collection、target_name=<key>）复制生成，见 [增加 template 页面文件](../../theme/api/add-template-file.md)。
- **专辑绑定**：一级大类与全部子孙专辑通过 `product-collection/update` 设置同一 `template_type`（如 `collection.backpacks`，不带 .json），二级/三级专辑共用本大类模板，显示本大类专属侧栏过滤。
- **同步铁律（用户要求）**：模板文件创建后，后续对 `templates/collection.json` 的任何修改（装修/配置/filter 重建）**必须同步到所有 `collection.<key>.json`**——运行 `sync-collection-templates.js <theme_id>`（base 覆盖非 filter、保留各布局自己的 filter），禁止只改 collection.json。
- **流程顺序**：define-categories → 逐类 build-attribute-master → verify-brand-source→ 逐类 build-tag-plan → 逐类 apply-product-attributes → sync-collection-templates → 逐类 apply-collection-filters → enable-collvariantimage → 浏览器实测。

## 三·十四、汇总商品属性表与死值/翻译校验（v6.37，rules #96）

- **汇总商品属性表**：`merge-attribute-masters.js` 读取 categories.json 与全部 attribute-master.<key>.json，按属性名精确（sentence-case）合并、值文本精确并集去重，产出 attribute-master.merged.json；各大类独立总表保留（大类侧栏过滤仍按大类）。
- **统一打标**：tag 与商品附加属性均以汇总表为唯一来源——`build-tag-plan.js --master=attribute-master.merged.json` 生成合并 tag-plan（tag-plan.json），`apply-product-attributes.js --scope=data`（合并模式）基于汇总表创建/复用 prodattr 属性与子项、确保 tag，逐商品 product/update 回填 tags+productattr_info（商品跨大类时自动获得各大类属性 tag，去重由汇总表合并保证）；attrId/itemId/tagId 回填汇总表与各大类 master。
- **死值校验**：`verify-master-values.js`（build-tag-plan 前运行）逐大类删除 0 商品值并报告；apply-collection-filters 侧栏只显示 count>0 值。
- **翻译校验**：`check-translations.js` 校验汇总表与各大类全部属性名/值在 attribute-translations.json 有精确键 + cn/ko（值 en=显示值原文），缺失/大小写漂移 exit 2。
- **商品跨大类**：商品属于多个大类（其专辑集合与多个大类交集）时，AI 需在各所属大类总表中补齐该商品 assignment；汇总表合并后自动获得各大类 tag 与附加属性值。
- **规格扩展值同步（v6.37.1）**：规格（options）扩展进汇总表的新值（如 Yellow）会在 apply 合并模式回填时同步进「本大类商品实际携带该值」的大类总表，保证侧栏可过滤；各大类总表死值由 verify-master-values 按合并 tag-plan 实际 tag 计数剔除（无 tag-plan 时回退 assignment）。

## 四、product/update 全量转换注意（铁律）

- product/update 为**全量覆盖**：必须用 product-info 全量字段转换（product 扁平去 variants/images/options 等，顶层透传 collection_ids/tags/productattr_info 等），参考 `apply-product-optimizations.js` 模式。
- tags 必须 id+title 成对对象数组；productattr_info 结构 `{ id:'', attr_id, item_ids:[] }`（item_ids 为属性值 itemId，attr_id 为属性 id）。
- 商品数据被外部更新/导入覆盖后，tags 与 productattr_info 会丢失——直接重跑 `apply-product-attributes.js` 即可恢复（幂等）。

## 五、验收

- prodattr 插件已开启（addons-prodattr/get status=1）；属性与值存在且回读一致。
- 商品回读：抽样商品 tagIds 含属性 tag、productattr_info 非空；全量 updated=N、failed=0。
- 专辑页 filter 块与属性总表一致；浏览器实测点击属性值后商品数正确下降且 >0；无 0 商品值、无单值属性组。
- `verify-theme` / `validate-links` / `selfcheck` 全绿。

## 六、已知边界

- **v6.35 大类拆分后**：每个大类一个专辑模板文件（collection.json + collection.<key>.json），filter 组按大类专属；**v6.37 起计数按合并 tag-plan（tag-plan.json）过滤本大类商品集**，与商品实际 tag 一致；**同大类内**仍不按专辑差异化（大类下所有专辑共用布局与过滤值）。
- color swatch：`design_filtergroup=color` 依赖主题 `product_colors` 色表（全局 settings_data.json）。当前主题二次开发片段（collection-sidebar_tag_fiter.liquid）已修复大小写匹配 bug，hex 可正常注入；若后续主题片段改动导致不可达/不注入，脚本会自动回退 default（复选框列表，功能完整）。二次开发文件通过 save-file-content 修改**生效**（参与线上渲染），但需发布主题 + 刷新缓存后验证。

## v6.39 硬门禁与兜底（防「专辑页无侧栏过滤」复发）

- **硬门禁**：`check-collection-layout.js` 校验每个大类模板文件（collection.json + collection.<key>.json）的 main-collection-product-grid 必须含 type=filter 的「按标签筛选」子卡片，settings 含 design_filtergroup / title.text / filtergroup[]（每项含 title/id/lang_params，id 从 product-tag/list 校验必须是商品实际挂的 tag id）；缺失、空 filtergroup、非法 id 均 exit 2。已接入 site-builder-preflight --stage=5/6 与 acceptance 必跑清单。
- **fallback 兜底**：`apply-collection-filters.js` 在本大类 master 缺失/无有效 tagId 时不再跳过——优先用商品 options/variants 颜色值 + 内置色表推导 Color 组（design_filtergroup=color，覆盖≥2 才建组）；否则用商品现有 tag 生成默认分组（title=Tag，lang_params cn=标签）；仍无 tag 时写空 filtergroup 的 filter 块并启用默认 price/vendor/availability 过滤；plan.md 记录 filterMode=fallback。
- **数据源铁律（v6.21 强化）**：商品 options/variants 颜色值必须参与 Color 属性（build-attribute-master 草稿与 build-tag-plan 规格映射均接入），**禁止仅凭标题判断「无属性」而整体跳过属性管线**——否则专辑页将完全没有侧栏过滤。

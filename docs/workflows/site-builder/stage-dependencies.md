# 数据阶段与新主题阶段的依赖

显式顺序：**0 → 1 → 2 → 3（确认方案）→ 2b（属性数据）→ 4（数据对象）→ 5（新主题与呈现）→ 6（全量验收）**。同一范围已授权时继续执行；阶段重排不增加业务授权，也不重新询问已确认事项。

| 阶段 | 本阶段完成范围 | 不能宣称已经完成 |
|---|---|---|
| 2b | 大类与属性总表、真实tag/prodattr关联、翻译；`check-attribute-policy.js --scope=data` | collection模板、主题侧栏过滤和真实页面效果 |
| 4 | 本轮真实对象、商品归属、正文/meta、已提交菜单的真实目标；新页面默认 HTML + status=2 已创建，用户明确指定的DIY例外有完整图文草稿 | 新主题selector绑定、显式DIY例外渲染、布局、图片规格、浏览器QA、发布就绪 |
| 5 | theme-new两段式创建本次新主题；模板/template_type、过滤、仅显式DIY例外的渲染/提交、完整菜单及header/footer绑定、图片规格、结构/选择器/间距/真实QA | 任一未执行或失败的门禁通过 |
| 6/发布前 | 全套内容、导航、主题和图片门禁及真实验收 | 用阶段4的数据报告替代主题检查 |

阶段4不要求尚未创建的新theme_id，不以旧主题或虚构ID代替。`verify-brand-source.js --scope=data` 和 `apply-product-attributes.js --scope=data` 执行原有数据逻辑，无需主题ID；后者仍会修改已授权的数据，data不等于只读。`check-attribute-policy.js --scope=data` 只读master/tag-plan/prodattr，返回未完成的主题检查；不带scope时仍是全量模式，要求真实theme_id。

## 阶段4的数据检查

准备会话内 `site-builder/stage-data-manifest.json`，覆盖本轮可执行数据对象、已提交菜单和待DIY页面。待业务资料页留在 page-plan.json 的 waiting_for_data，不作为空壳提交；阶段4可完成已授权且不依赖缺口的范围，阶段5/6与最终门禁仍不得把这些页面报完成。字段来自已确认方案和实际响应，不自行缩小清单使检查通过。运行：

```bash
node scripts/builder/check-stage-data.js
node scripts/theme/check-attribute-policy.js --scope=data
```

首个命令只调用详情/商品关联查询，不创建、更新对象或访问主题API。可用 `--manifest=<绝对路径>` 指定文件。其字段契约：

| 字段 | 用法 |
|---|---|
| `build_id` / `language` | 本次构建标识与已核实的店铺内容语言 |
| `objects[]` | 每项 `kind`、真实 `id`、预期 `handle`；kind支持collection/product/page/blog_collection/blog_article |
| `objects[].product_ids` | collection需验证的商品ID；逐页查询真实关联；`exact_products:true` 时要求集合完全相同 |
| `objects[].expected_fields` | 本轮更新后应精确回读的字段和值，例如title/meta；不填则仍检查基础完整性 |
| `objects[].draft_file` | 相对于manifest的JSON草稿路径（或绝对路径），含handle/language/title/body_html/meta_title/meta_description |
| `objects[].render_stage5:true` | 仅page可用，且必须有用户明确指定页面内容模板装修的会话证据：完整草稿等待新主题DIY；默认HTML页面禁止设置此项，并应在阶段4真实创建 |
| `objects[].min_words` | 明确方案的正整数正文最低词数；blog_article默认1500；page/collection默认1仅检查非空（不是质量通过），页面完整性由page-plan的required_sections/question_ids与逐页审核验证；其他语言按内容规范确定适用阈值 |
| `objects[].require_body` / `require_meta` | collection/page/blog_article默认true；只在本轮范围明确不改该字段时可用false，不能因此把空白导航页当完成 |
| `menus[]` | 已提交菜单的真实id；可用expected_items核对完整树，比较name/url_type/url_value/object_id/child |
| `navigation_plans[]` | 尚待第二批提交的 `{name,items}`；真实目标正常核验，缺id的/page路径必须对应已验证的render_stage5草稿 |

完整草稿是数据材料，不是渲染完成。新DIY页与对应菜单目标会列入 `pending`；已提交菜单绝不接受不存在的页面或草稿替代真实目标。无链接父项仅允许接口支持的 `url_type=0`、空URL且存在子项，其实际按钮与键盘交互仍在阶段5验收。不得为满足数据检查创建空壳页或静态假表单。

输出始终包含 `scope:"data"`、`publishReady:false` 与 `deferredGates`。读取失败、对象缺失、正文/meta不足、归属不符、动态URL不匹配真实handle会失败；仅有明确列出的DIY呈现可延期。校验词数不证明事实、可读性、图片适切性或视觉质量，仍按正文/图文规范复核。

data-content提交实际回执后由data-gate执行数据检查；preflight --mark=4 done仅核查该阶段的派生完成状态，不额外写stage-state也不重复再跑门禁。非默认manifest通过data-gate的task_args传--manifest。检查点保留数据scope、构建标识和待呈现事项，不代表发布就绪。

## 阶段5与最终门禁

阶段5按本轮模块依赖核实前置任务，新建主题时执行页面cache gate与theme-new技术两段式；修复已有主题时只操作已授权目标；token不能替代业务授权。按创建响应记录真实新theme_id，失败保留实际断点，不再创建第二个主题来回避原失败。

新主题可用后依次完成：

1. `sync-collection-templates.js <theme_id>`，全字段更新/回读template_type；逐类 `apply-collection-filters.js <theme_id> --category=<key>`，适用时执行规格主图设置。
2. 仅对用户明确指定模板装修且有会话证据的新页面进行DIY渲染并提交；默认HTML页面不得在此阶段重新渲染或覆盖。核对已存在同用途页，统一提交最终菜单（确需过渡导航时才有第二批）。header/footer绑定使用实际menu s_id/editId及data-select契约。
3. `set-pcard-ratio.js` 与 `apply-image-spec.js <theme_id>`；继续执行内容、布局、菜单绑定、属性全量、图片、section-schema、home-selectors、间距与真实QA。全部页面完成后再生成llms。
4. 阶段5检查完成才标记5；阶段6完整复验，发布前 `check-build-gates.js <theme_id>` 保留全部原门禁并增加menu-binding。

`check-collection-layout`、`check-menu-binding`、完整`check-attribute-policy`、`check-image-spec`和真实QA是延期到有主题时执行，不是删除或豁免。不得用跳过选项、非本轮目标主题、修改结果或提前done掩盖失败；这次依赖修复不改变发布授权或原最终门禁逻辑。

编号与模块适用性以[orchestration](./orchestration.md)为准；既有主题修复不必创建新主题，局部任务不把未授权模块伪标做过。阶段6的build-gates不要求阶段6先done。

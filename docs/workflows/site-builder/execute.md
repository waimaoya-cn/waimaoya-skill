# 建站实际执行：范围、依赖与字段归并

> **v4.16执行优先级**：经营资料缺失按[delivery-resilience](./delivery-resilience.md)继续可做工作、收尾集中補交；本文旧“任一待办即停整阶段”不适用于已安全隔离的经营资料。装修阶段共用[公共总纲](../../theme/workflow.md)及其图片/菜单/三端QA规则。最终按[delivery-review契约](./delivery-review-contract.md)留真实证据。

先读[架构](./architecture.md)与[编排契约](./orchestration.md)。本页是唯一执行顺序说明；专题是技术配方，不是要求再次从头执行的流程。阶段编号兼容0 → 1 → 2 → 3 → 2b → 4 → 5 → 6，具体依赖以build-tasks.json为准。

## 0–1：范围与事实基线

1. 核实当前会话绑定、B2B/B2C平台族、实际retail/inquiry/hybrid、经营角色、默认语言与货币、既有站点状态。
2. 区分全站建设、已有站升级、局部修复、只读审计；记录本次modules、授权范围、保留对象和明确不做的事项。新请求不必是新build；继续原任务不运行reset。
3. 初始化本轮上下文后采集一次真实基线，保留检查点。AI分析样本可有限抽样；实际批量处理覆盖本轮授权的全部目标，不能用样本冒充全量。现有站商品数据优化默认不做。
4. 若商品持续导入，按ID/更新时间/本轮目标字段比较新增或变化，不以total相同判无变化；先刷新采集基线再针对差异调整归类/属性方案，不无条件重写所有已正确对象。
5. 只读权限/插件/能力缺口标注；写权限错误停止对应任务，不换路径、不擅自安装插件。无商品可做明确授权的本地草稿，不能假造商品卡或宣称可购物。

## 2：仅在需要重新设计时研究

1. AI先发现候选站并形成采集方案，再site-probe验证，不让探测脚本读取尚未生成的候选文件。
2. 根据用户的文字/图片来源授权确定站点数、图片模式和范围，collect-supervised优先续采，默认不带--force。网络失败只补失败站点。
3. AI读取真实文字/结构并完成research-raw → research-ia；research-gate在产物存在以后执行，不用研究完成作“启动前置”。
4. 已有站局部修复不重新研究整个行业。沿用研究须注明适用范围/时间与事实核实，不把其他店铺上下文自动带入。

## 3：方案与一次有效授权

1. [framework](./framework.md)决定商品分类/页面/导航/首页/主题和SEO分工；[详细确认](./detailed-confirmation.md)按实际范围呈现。局部修复给出问题、修改点、影响与验收，不能额外要求全部建站选择。
2. 页面按[custom-pages](./custom-pages.md)做真实业务角色与资料缺口，[buyer-questions](./buyer-questions.md)分配问题：首页有限短答、详情页承接完整答案；[gmc-readiness](./gmc-readiness.md)区分网站准备与账户审核。
3. SEO草稿先提供给内容负责人，与正文一次提交；新增页面不要“先创建空壳→后填正文→再填meta→再次DIY重建”。
4. 保存不可变approved-plan与授权出处。已确认同一范围不重新询问；新增删除、插件开通、交易配置或发布仍需相应授权。装饰技术token不是业务批准。

## 2b：属性只走一条管线

1. attribute-plan：define-categories → 逐类AI草稿/build-attribute-master → verify-brand-source --scope=data → verify-master-values → merge-attribute-masters → build-tag-plan → AI翻译与check-translations。
2. 属性维度以商品实际差异决定；推荐4个不等于编造4个。极少属性时用已有明确参数按真实数量校验并说明；无可归纳属性则保留现有/原生过滤，记录不适用部分。
3. attribute-write：先begin，按合并方案执行apply-product-attributes --scope=data。默认合并已有标签；不调用clear-shop-tags，不默认prune旧组。不在后面的“系统配置tag”再走第二套打标。
4. 该脚本对目标tag/属性已一致的商品跳过保存；更改前复读、防覆盖检查，保存后逐商品回读。写请求超时不自动重发，先核实实际状态。
5. 只在用户明确要求清理时另做精确对象清单/授权/备份与验证。备份不能使删除自动获得授权。
6. 模板过滤、template_type、规格图开关留到阶段5；属性准备不需要虚构theme_id。[技术配方](./attribute-filter.md)不改变本顺序。

## 4：数据内容写入与对象级检查

1. 复用已确认可用的对象/handle；有同名但不属于本轮修改范围的对象时先比较用途，不能“查到就覆盖”。不delete+create绕过ID冲突。
2. 专辑负责人统一归并正文、meta、商品归属与本轮图像目标，按[专辑规则](../../collections.md)提交；真实品数不足时调整布局/方案，不乱加无关商品凑数。
3. 商品title/body/handle等仅在用户授权优化时改；见[product-optimization](./product-optimization.md)。属性关联不等于商品营销文案修改授权。
4. 页面按page-plan逐页生成事实完整图文草稿，主题相关DIY留待渲染；HTML页可直接提交完整内容。缺证书、地址、配送时效等不编造、不发布占位条款。
5. 博客数量/长度按批准的内容策略与受众阅读任务，涉及既有规则的调整在方案说明；缺能力或无适用博客时不要仅为首页样例含博客区块而强建文章。文章配图/摘要/meta/发布状态遵循[blog-content](./blog-content.md)。
6. 生成stage-data-manifest并通过check-stage-data；objects覆盖本轮对象，尚未提交的最终菜单记录navigation_plans。只验数据，不要求尚未有的新主题。manifest中的DIY草稿只表示有内容，绝不代表已渲染。
7. 本阶段不重置、不再从0采集、不重复执行2b；少量新增对象直接读详情并维护本轮快照。

## 5：呈现、导航与SEO/GEO最终整合

1. theme-prepare：真正写装修前运行ensure-render-preview；全站新设计按授权创建新架构主题，局部修复使用明确目标主题。创建响应立刻记录真实ID；创建结果未知先查已有结果，不创建第二个。新主题不隔离页面/菜单/系统配置——这些写入可能立即影响线上，必须在方案说明。
2. 基础模板/市场样式最多在初始搭骨架时应用；记录完成点，后续重试不能重套模板覆盖定制。主题配色与tokens冻结后交给页面/图片工作者。
3. page-render：不同页面草稿/生图可在隔离目录限流并发（默认2），同页一个负责人；整合真实handle、DIY/body/meta/配图后一次提交。商品视觉须参考真实商品图AI生成，真实证书不得生成式伪造。逐页检查详见[visual-pages](./visual-pages.md)。
4. navigation：所有目标存在后读取最新menu/info，merge-menus输出完整树，再由单一负责人提交与回读。默认只提交最终菜单；只有明确需要在建站过程中先开放已完成内容时才建第一批。/contacts用系统页；结构按已确认的menu-hierarchy-plan，不覆盖商家原有未授权子项。
5. theme-finalize：统一处理collection模板/template_type/过滤、首页选择器、图片规格、header/footer与间距；遵循[decorate](./decorate.md)。只改差异，不用旧整表payload回写。生成图片来源/尺寸结果一次，多步骤共享同一产物。
6. seo-finalize：依据最终真实页面/商品/菜单补齐SEO差异，改handle才建立对应301；JSON-LD避免和主题/插件重复。robots先读取现有公开内容并合并授权规则；系统sitemap只检查不手动生成。
7. llms在最终内容稳定后生成一次增量结果，任何入口都必须有10组GEO endpoint，并保留合理原文；宿主AI宽松核验事实后提交、公开回读。缺内容时不要提前全量覆盖llms然后重复再生成。
8. operations：只处理已授权且适用的配置，默认不开插件/多语言/多币种/支付。B2B询盘插件存在不等于允许启用；goseo/scripttag/统计代码也不例外。tag不重复执行。零售物流/支付与询盘联络分别评估。
9. 全部本轮写入完成后统一刷新缓存；批次中只有为验证刚改内容确有需要时额外刷新。渲染预览校验与必要回读保留，不能为了提速跳过。
10. 失败回到具体任务/具体对象：已成功对象回读复用；只修失败/变化部分，已提交全文不再次AI重写。

## 6：只读验收、交付与发布边界

1. check-build-gates按上下文modules汇总实际只读检查；不以先填阶段6 done作为前置。任何未执行项不得填通过，也不能用--skip-gates。
2. 验收中的问题记录为修复任务，回到对应负责人处理后只失效相关后续证据；验收脚本本身不enable插件、不改正文、不创建llms。
3. AI完成真实交互、桌面/平板/手机视觉、事实一致性与缺资料检查；页数齐全不等于GMC审核通过。各业务场景沿适用转化路径实测，不要求询盘站执行零售付款。
4. 分别报告：本轮范围已完成、预览/视觉已验收、待业务资料、运营是否就绪、是否已获发布授权、是否实际发布。未要求发布可交付预览结束，不反复等待“发布”才能算交付。
5. 只有实际用户允许才发布；发布后检查正式域名、默认主题ID与缓存，不凭预览正常代替线上验收。之后发现问题只修对应缺陷，不把流程倒回全新建站。

## 全量覆盖接口注意

先查本Skill当前API文档，不凭旧步骤记忆。blog/page/collection等info可返回list没有的正文字段；只读POST参数按文档的query string传递。
首页SEO字段为seo_title/seo_description/seo_keywords；basic-set必须保留实际language/currency，不回退en/USD；模板读取取file_content.content，保存纯JSON内容，不把包装对象回写。
同一字段有并发修改时使用resource-patch检测并重新决策；脚本无服务器CAS，不能承诺完全原子事务。[恢复与版本](./data-layering.md)按精确证据处理。

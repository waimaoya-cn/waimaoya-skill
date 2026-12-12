# 交付证据文件

文件均放当前temp/site-builder；独立装修复用检查内容但不要求这份建站文件。只由实际看过页面/截图的宿主模型填写，不由脚本填true或猜测。

delivery-review.json结构：

- version=1、build_id、theme_id、language、model。
- inputs：本轮最终内容/主题文件/API回读的不可变文件列表，每项path/sha256。不得用旧草稿替代已提交内容。
- targets：path（站内路径）/reason（为什么纳入）；至少首页，全部build/reuse自定义页由门禁自动合并；Agent另列每种改动专辑布局、商品边界样本、博客与相关系统页面。补充链接/内容清单不能只看一个样本。
- design_review：navigation/capacity/assets三项实际核验结论，适用主题时均true。
- cases：每个目标的desktop/tablet/mobile记录，含path/device/viewport:{width,height}/url/engine（host_browser、playwright或cdp）/theme_id/checked_at，screenshot、dom、interaction_log各为path/sha256；content_inputs_sha256=workflow-state.digest(inputs)。
- cases[].checks：language/typography/spacing/links/contact_actions/navigation/images/responsive/console_network/keyboard_forms/content_truth/no_ai_image_origin_labels，逐项实际检查后填写true；最后一项须核对可见文案、`alt`/`title`/`aria-label`、结构化数据及图片像素均无 AI 生成来源标签。不适用的交互在interaction_log写明具体原因，并检查有无不该出现的入口。不能空造日志或用一次检查覆盖不同布局。
- issues：始终数组。每项id/problem/status；fixed另含fix/retests（真实文件path/sha256）；not_applicable另含reason/evidence；open不能通过。缺经营资料不放进设计缺陷里假关闭，使用completed_with_gaps回执。
- home_seo：网站SEO插件最终三字段seo_title/seo_description/seo_keywords。home_seo_review含engine=host_ai_model、model、approved、payload_sha256、rendered_head_verified、head_evidence:path/sha256。后者来自真实首页head抓取，核对title/description/keywords对应插件值，不能只读后台。
- 相关decoration-assets.json必须带同一build_id与theme_id；每项素材按公共图片契约通过。

```bash
node scripts/builder/check-delivery-review.js
```

门禁只读：重新读取当前站点默认语言、网站SEO插件，核对当前目标主题和素材hash、已登记页面三端证据、问题闭环，并扫描三端 DOM 证据中的 AI 图片来源标签。机械检查不能读取图片像素、证明AI身份、截图真实性或文字事实，仍需要实际浏览器和模型复核，不得宣称脚本能自动辨别所有视觉/业务错误。

scopeReady、siteReady、GMC与publishReady分开；build-gates自动调用本门禁。无可用浏览器/视觉能力时未验收，仍继续其他独立工作，不填假通过。用户补交经营资料后失效并重测实际受影响inputs与页面。

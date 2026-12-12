# 页面计划、资料缺口与验收契约

当前会话所有文件写入 runtime 解析的 `temp/site-builder/`。页面工作目录为 `pages/<page-key>/`；该目录、计划、问题池、截图和生成记录都不进入 ZIP。此契约由所有宿主 Agent 共用，不依赖特定工具名。

## page-plan.json（version=1）

| 字段 | 含义 |
|---|---|
| build_id / shop_type / language | 本轮构建、真实店铺类型 10/20、已核实网站语言 |
| transaction_mode | retail / inquiry / hybrid，来自实际购买路径；不能仅由店铺类型假定 |
| theme_tokens_ref | 本轮共享色板/字体/圆角/间距/按钮/容器快照文件；阶段 3 可规划，阶段 5 对照实际主题 |
| pages[] | 稳定 key、roles[]、state、reason、url、layout_family、reader_goal、voice_brief、content_flow[]、required_sections[]、question_ids[]、evidence_refs[]、missing_data[]、assets[]、delivery |
| pages[].roles | company/contact/shipping/returns/privacy/terms/support/faq/buying_guide/manufacturing/quality/certifications/customization/applications 等；角色不依赖英文标题 |
| pages[].state | build（本轮制作）、reuse（核实沿用）、waiting_for_data（暂缓）、omit（不适用且有理由） |
| pages[].required_sections | 本页必须覆盖的内容主题/问题模块，不以词数凑完成 |
| pages[].reader_goal / voice_brief / content_flow[] | build/reuse 页的真人读者目标、说话关系/专业语气和自然阅读顺序；先于问题覆盖确定，不能用问题 ID 列表代替 |
| pages[].missing_data | 每项 field/request/impact：缺什么、请商家提供什么、影响哪里；保留到补齐，不能自动清理 |
| questions[] | id/question/origin/source_refs[]/decision/reason/owner_page；origin=ai_inferred/customer/product/research；decision=selected/deferred/rejected |
| question_pool_reason | 必填：说明问题池的业务范围、复杂度、来源与去重结果；数量不是完成目标，没有 100/150 条最低数，不能补水词过门禁 |
| home | max_questions、question_ids[]、reason、section_roles[]；必须保留 product_discovery，预算由实际设计决定 |
| links[] | from（home/footer 或源页面 key/真实路径）、to（目标页 key）、anchor_text、purpose，可带 fragment；临时草稿不作为上线目标 |
| gmc | in_scope 布尔值、reason、sources[]（url/checked_at）、requirements[]（role/page/status/reason/evidence_refs[]） |
| gmc.requirements[].status | verified / missing / not_applicable；按 GMC 规范逐项列信息核验，不能只填 5 个空壳角色 |

`company/contact/privacy` 默认纳入业务评估，零售/混合交易另纳入 `shipping/returns/terms`；数字交付等可用相应说明页承载 shipping 角色的适用说明。制造/认证等页的 build/reuse 状态必须有本店事实来源；waiting_for_data 不要求假造证据。B2C 排除 GMC 时记录真实用户范围原因。B2B 可以有采购交付/索赔说明，不能仅因名称含 Shipping/Return 被判失败。

`reader_goal`、`voice_brief`、`content_flow[]`、`required_sections`、`question_ids` 由计划固定；交付核验不得从最终结果反推缩减计划。`question_ids` 是覆盖映射，不是公开目录：正文先按真人采购路径组织，交付时再记录每个主题/问题的实际落点与答案来源。结构检查不判断事实真假。

## 两阶段检查

```bash
node scripts/builder/check-page-plan.js --phase=plan
node scripts/builder/check-page-plan.js --phase=final
```

也可用 `--plan=<路径>` 指定本轮计划；CLI 的 temp 参数通过 runtime 映射，Windows/macOS/Linux 一致。

plan 只读本地，检查业务覆盖、角色/资料缺口、问题归属、首页预算与链接、GMC 核验资料。waiting_for_data 合法并输出 pending；plan 的 ok 不代表可公开发布。

final 对每个 build/reuse 自定义页调用正式 page/info 只读回读，检查真实 id/handle、正文哈希与审核记录一致；系统 /contacts 的正文与截图由浏览器采集到本地。逐页内容/视觉审核必须实际进行。delivery 字段：

```json
{
  "id": 123,
  "body_sha256": "审核后的完整 body_html SHA-256",
  "content_file": "pages/company/contact-visible.html",
  "review_file": "pages/company/review.json",
  "desktop_screenshot": "pages/company/desktop.png",
  "tablet_screenshot": "pages/company/tablet.png",
  "mobile_screenshot": "pages/company/mobile.png"
}
```

content_file 仅系统联系页读取；普通页使用在线详情。review.json 含 `model`（实际审核宿主模型）、`approved:true`、`body_sha256`、`covered_sections[]`（对应 required_sections）、`answered_questions[]`（对应 question_ids）、`reader_walkthrough`（实际顾客如何读到关键信息、条件/取舍和下一步）、`checks`（facts/questions/geo_structure/human_readability/natural_voice/buyer_journey/question_integration/theme_match/desktop/tablet/mobile/links/images）、实际发现与处理说明。checks=true 必须有真实检查；文件存在、布尔值和哈希一致只能防漏项与过期，不能证明文案自然、图片好看或商家资质真实。

所有正文图片与 CSS 背景、srcset/移动图等均登记 assets：`url/origin` 加公共图片契约的 `slot/output_file/output_sha256/optimization_file/review_file` 等来源字段；路径相对page-plan目录，每个slot唯一且按decoration-policy验证实际WebP/压缩报告/最终看图审核；origin 可为 product_reference（须 reference_urls[] + generation_file）、ai_generated、business_original、licensed。商品原图 origin=product_original 禁止；product_reference 需实际生图任务与输出记录，换 URL/扩画布/改格式不算。机械检查覆盖 img src；其他图片字段由逐页 image review 对照实际 DOM/schema 检查，不得声称脚本覆盖全部 CSS 与懒加载来源。

final 有资料 pending 或页面未验收则不可报全部完成。输出 pageDeliveryReady 与 gmcWebsiteReady，后者仅指本轮网站内容；gmcAccountApproved 始终为 null，Google 的实际审核、Feed 与结账功能另核实。`check-content-strategy.js` 和发布聚合门禁调用 final。资料待补时继续不依赖它的工作并交付具体补交清单，不能将 pending 状态伪标 done。

### 确认后暂缺经营资料

新增 --phase=available：已做页面与final一样完整回读和桌面/平板/手机验收；pending只可来自当前有效completed_with_gaps的business_data回执，并按page.key或gmc:role对应targets。不能用available豁免图片、正文、QA或未注册缺口。final仍要求全部补齐。具体续跑见[delivery-resilience](./delivery-resilience.md)。

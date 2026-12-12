# 确认后不中断：缺资料继续与集中补交

二段式业务确认后，在已授权范围内持续完成可做工作。手机号、Email、WhatsApp、公司法定名称/地址/简介、营业时间、交期/退换货事实、资质证据缺失，不再逐项打断用户。网站基础资料来自本店后台和商家，不抄参考站，不用模板占位冒充事实。

## 执行与状态

1. 发现缺项立即记入当前任务回执的 pending；字段没有可靠值就不展示，已有核实值保留。不会因缺电话而放弃商品、页面布局、导航、首页 SEO 和三端 QA。
2. 对强依赖资料的句子/联系按钮/资质模块暂不生成；必要时整页 waiting_for_data。不输出“待填写”、假邮箱/假电话/假公司或未经确认的交期。不把未完成页面挂为真实导航目标。完整的待补页留在 page-plan 中，不从计划删除以假装完成。
3. 本任务可做部分完成并回读后，用 completed_with_gaps 留证。它允许依赖方继续，但不等于 done；stage.available 与 stage.done 分开。
4. --mark waiting_for_data / blocked 仍代表尚无安全完成边界，不能用它绕过依赖。授权、Token、站点身份、默认语言读取失败、权限错误、未知写入结果、内容/图片/浏览器质量失败不是经营资料缺口；停止受影响操作、保留证据并继续真正独立的工作，不能伪装 business_data。
5. 所有可做任务和其 QA 收尾后，集中给用户一份去重补交清单：缺什么/用于哪里/建议提交格式/当前安全处理/补交后会改哪些内容。区分“可用部分完成”“资料待补”“网站/运营/GMC/发布未就绪”；不要为了等电话让整个流程停在中途，也不能声称全部完成。

回执沿用 orchestration 中 files/operations/authorization_ref，增加：

```json
{
  "pending": [{
    "id": "contact-email",
    "kind": "business_data",
    "category": "contact",
    "field": "site_email",
    "request": "请提供可公开的客服邮箱",
    "impact": "联系页及页脚邮件入口待补",
    "targets": ["contact", "footer"],
    "safe_action": "omit_unverified",
    "resume_tasks": ["operations", "page-render", "theme-finalize"]
  }],
  "continuation": {"safe": true, "unresolved_writes": false}
}
```

category 允许 contact/company/policy/business_evidence；targets 使用 page-plan 的 page.key、具体字段/模块定位；GMC缺口用 gmc:contact/shipping/returns/privacy/terms/transaction 等对应键。resume_tasks 按实际影响列出，不能为了省事全列。以上示例不是完整回执。

```bash
node scripts/builder/workflow-runner.js --mark data-content completed_with_gaps --receipt=<回执绝对路径>
node scripts/builder/workflow-runner.js
```

退出码3表示已完成可做部分但存在明确资料待办；2表示仍有未完成/阻塞任务，1表示执行失败，0才是所有任务完成。completed_with_gaps 必须有真实部分回读；未知写入不释放协作锁。脚本校验结构/哈希不能证明授权真实，Agent必须核对会话。

## 数据和验收边界

stage-data-manifest.objects/menus 只登记本轮有实际对象或完整DIY草稿的可做子集；待资料页继续在 page-plan 和 pending 中，不能假造 id/body_html。check-page-plan --phase=available 对所有已做页面执行和 final 相同的回读/内容/三端检查，但只允许有当前有效 business_data 回执覆盖的资料缺口；其他失败仍拦截。check-build-gates 自动据当前回执选择 available，绝不 --skip-gates。报告 availableWorkReady 可以为 true，而 scopeReady/siteReady/publishReady 仍不能因此为 true。

## 补交与续办

用户补交后核实公开用途、格式、国家区号、事实关联；合并到原 gap.id 的事实记录，不把内部隐私写到网站。不更改原始证据，另存新版本；按 resume_tasks 选择性 invalidate，逐对象新鲜回读，保留商家后来修改，仅补受影响字段。更新相关页面→首页摘要/联系方式→内链→SEO/结构化数据（只有实际受影响才改）→对应三端复验→全量关键链路回归。

原 completed_with_gaps 的保留记录必须随受影响任务复核后替换为新的 done/剩余缺口回执；不只从一个外部清单划掉就算完成。已完成研究、建专辑、建主题、生图不从头重跑。同范围补资料不再要求第二次建站确认；新的收费、权限、公开发布或超出范围的操作另取授权。

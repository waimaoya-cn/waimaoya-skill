# 自定义页面 GEO 字段规范

> 全部选填；基于页面正文真实内容；不更新页面标题/正文/meta。
> API：[GEO-自定义页面-保存](../../../geo/page-save.md)（page_id 必填，缺失服务端 500；hash ≤63）。

| 字段 | 说明 |
|------|------|
| summary / semantic_content | 表达层；页面是什么/讲什么/对用户作用；忠于正文 |
| page_type / topic | 表达层；页面核心类型与主题 |
| category_path | 表达层；2–5 级语义分类路径 |
| key_topics / key_facts | 表达层；核心主题与可被 AI 引用的事实 |
| benefits / applications / target_users / user_questions / solution_scenarios | 表达层；由正文归纳 |
| search_terms | 表达层；自然语言检索表达 |
| entities / related_topics | 表达层；真实出现或可确认的实体与关联主题 |
| faq | 表达层；答案可被正文/店铺数据支持，不足则少填或空 |
| related_products / related_collections | 表达层；仅页面明确涉及时填语义关系（不存商品原始数据） |
| commercial_info | **事实层**；仅页面含真实商业信息时填 |
| geo_score / source_content_hash | 评分 / ≤63 快照 hash |

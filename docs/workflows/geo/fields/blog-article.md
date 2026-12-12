# 博客文章 GEO 字段规范

> 全部选填；正文是主要事实来源，标题仅辅助；不更新文章标题/正文/meta。
> API：[GEO-博客文章-保存](../../../geo/blog-article-save.md)（article_id 必填；hash ≤63）。

| 字段 | 说明 |
|------|------|
| summary / semantic_content | 表达层；先完整理解再提炼，忠于原文事实 |
| article_type / topic | 表达层；由标题+正文综合判断 |
| category_path | 表达层；2–5 级语义分类路径 |
| key_topics / key_points / key_facts | 表达层；核心主题/观点/可引用事实（事实须有原文依据） |
| definitions | 表达层；仅文章明确解释的术语 |
| user_questions / solution_scenarios / target_users | 表达层；由正文反推 |
| steps | 表达层；仅文章明确提供步骤时填 |
| decision_factors / comparison_dimensions | 表达层；仅文章实际讨论时填 |
| limitations / prerequisites | 表达层；仅原文明确说明时填 |
| related_products / related_collections / related_articles / entities | 表达层；实际涉及才填语义关系 |
| search_terms / faq | 表达层；检索表达与可被正文支持的 FAQ |
| geo_score / source_content_hash | 评分 / ≤63 快照 hash |

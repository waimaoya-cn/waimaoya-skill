# 博客专辑 GEO 字段规范

> 全部选填；基于博客专辑与其中文章的真实内容；不更新博客标题/正文/meta。
> API：[GEO-博客专辑-保存](../../../geo/blog-collection-save.md)（collection_id 必填；hash ≤63）。

| 字段 | 说明 |
|------|------|
| summary / semantic_content | 表达层；专辑是什么/讨论什么/服务谁；文章内容优先于专辑名 |
| blog_type / topic | 表达层；由文章整体判断的内容类型与核心主题 |
| category_path | 表达层；2–5 级语义分类路径 |
| key_topics / key_questions | 表达层；3–10 个核心主题与主要回答的问题 |
| target_users / applications / use_cases | 表达层；由文章归纳，无依据不推断 |
| content_pillars | 表达层；3–8 个稳定内容支柱 |
| knowledge_relationships | 表达层；可确认的知识关系，否则空 |
| search_terms / entities / faq | 表达层；检索表达/实体/集合级 FAQ |
| geo_score / source_content_hash | 评分 / ≤63 快照 hash |

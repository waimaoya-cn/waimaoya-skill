# 商品专辑 GEO 字段规范

> 全部选填；基于专辑与其中商品真实数据；不更新专辑标题/描述/meta。
> API：[GEO-商品专辑-保存](../../../geo/product-collection-save.md)（collection_id 必填；hash ≤63）。

| 字段 | 说明 |
|------|------|
| summary / semantic_content | 表达层；专辑是什么/含什么/面向什么需求；LLM 语义化正文 |
| collection_type | 表达层；核心商品集合类型（取自商品数据，不使用固定示例） |
| category_path | 表达层；2–5 级语义分类路径 |
| key_features | 表达层；专辑共有代表性特征（勿把单品特征当专辑特征） |
| benefits / applications / use_cases / target_users | 表达层；由实际商品归纳 |
| product_types | 表达层；专辑覆盖的商品类型 |
| product_relationships | 表达层；替代/互补/配套等关系，仅可确认的关系 |
| selection_guide | 表达层；真实选择因素（用途/尺寸/材质/容量等） |
| comparison_dimensions | 表达层；真实比较维度 |
| filter_attributes | 表达层；实际存在的多取值属性名（不存具体值） |
| search_terms / faq | 表达层；检索表达与集合级 FAQ |
| commercial_info | **事实层**；MOQ/OEM 等必须真实 |
| geo_score / source_content_hash | 评分 / ≤63 快照 hash |

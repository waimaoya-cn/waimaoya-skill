# 商品 GEO 字段职责

全部 API 字段参见 [product-save](../../../geo/product-save.md)。生成/推荐复核必读 [product-knowledge.md](../product-knowledge.md)。所有字段均受真实性约束；字段可选不等于跳过关键问题复核。language_code=en，source_content_hash≤63。

| 字段 | 类型 | 推荐/回答作用 |
|---|---|---|
| summary | string | 快速识别商品及首要匹配点；保留决定性条件，不堆属性 |
| semantic_content | string | 解释为何匹配、如何选择、适用条件和关键未确认项；无需固定长度 |
| product_type | string | 商品自身的类型，明确完整品/部件/附件/服务，不用营销专辑名替代 |
| category_path | array[string] | 合理语义层级，不强凑层数，不替代商城多对多归属 |
| key_features | array[string] | 有辨识度的可证特征，不在每个数组反复换词 |
| benefits / purchase_reasons | array[string] | 特征对应实际买家需求；推导需有条件，允许留空 |
| differentiators | array[string] | 可证差异，不虚构竞争对手或绝对优越性 |
| applications / use_cases | array[string] | 行业方向/具体场景；按真实适用性区分，不扩能力 |
| solution_scenarios | array[object] | 需求、已有事实、解决方式和前提；对象键按语义明确命名 |
| target_users | array[string] | 从真实用途识别购买者/使用者，不能凭店铺类型捏造服务 |
| product_attributes | object | 材质、颜色、结构、形态等定性筛选维度；不要为显得丰富而复制技术参数 |
| specifications | object | 直径、尺寸、额定值、公差等可测量技术参数，保留单位、条件和变体范围；未知不填确定值 |
| compatibility | array[object] | 仅确认的对象/版本/条件；同接口或外观相同不自动兼容 |
| limitations / not_suitable_for | array[string] | 证实的限制/排除；未说明不是不适用，未知放解释/FAQ和本地 gaps |
| commercial_info | object | 本品适用且有证据的订购、定制和交付信息；“按要求定长”等通常放这里；缺省不写具体交易价格和内部 SKU |
| faq | array[object] | question/answer 回答未被摘要或结构字段覆盖、会改变选择/使用/询盘的疑问；无固定条数，不复述现成参数凑数 |
| search_terms | array[string] | 真实名称、属性/用途、条件和采购意图表达；按意图多样性而非条数验收，不能加无源认证/用途吸引错误需求 |
| geo_score | number | 可省略；只表示已定义口径的完整度，不是推荐概率、AI 排名或真实性分数 |
| source_content_hash | string | 完整生成证据快照的 hash，≤63；不代替 payload 对比 |

同一事实只指定一个规范结构字段：定性维度归 product_attributes，可测技术量归 specifications，用途归 applications/use_cases，商业/定制能力归 commercial_info。semantic_content 可综合解释，不另造一份参数真相。

API 不支持的证据来源、问题覆盖和审核结论放本地 review；不能把它们直接当作顶层字段提交。公开接口可能合并平台 category、vendor、价格/库存/变体等数据，必须运行 public-view-audit 并与生成字段分开解释。空 vendor 是身份缺口，不能自动用店铺名称补成商品品牌或制造商；空 sub_title 的键是否返回属于服务端响应设计。

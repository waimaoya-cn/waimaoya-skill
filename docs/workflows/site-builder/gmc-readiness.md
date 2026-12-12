# B2C 页面与 Google Merchant Center 资料核验

维护核对日期：2026-09-06。每次实际做 GMC 内容准备时，重新访问以下 Google 官方资料，记录日期、目标国家/语言、适用产品和结论到 `page-plan.json.gmc`。链接不可读或规则不明确时记录未核实，继续可完成内容，不以旧摘要宣称当前合规。

## 官方要求与 Skill 的页面方案

| 来源 | 核对重点 |
|---|---|
| [Editorial and professional requirements](https://support.google.com/merchants/answer/6150244?hl=en) | 业务内容完整、联系方式、退换/退款/取消信息、可用导航；拒绝占位与坏链 |
| [Merchant Center guidelines](https://support.google.com/merchants/answer/12756116?hl=en) | 直接购买、网站/商品数据语言、退款流程与时间、支付及完整费用、个人信息安全 |
| [Return policy setup](https://support.google.com/merchants/answer/14011730?hl=en) | 公开无需登录；退货情形、窗口、方式、费用与退款处理；网站和 GMC 一致 |
| [Shipping and return best practices](https://support.google.com/merchants/answer/15254380?hl=en) | 配送费用/时效与结账一致，退货页独立 URL，不藏在 FAQ/Terms/Privacy 中 |
| [Missing contact information](https://support.google.com/merchants/answer/12472091?hl=en) | 结账前容易找到有效联系渠道；站点与 GMC 商家资料一致，账户资料另核验 |
| [Online store requirements](https://support.google.com/merchants/answer/12160471?hl=en) | 固定可见价格、可直接购买、常规支付与购买条件；纯询盘不等价于可购买 |
| [Misrepresentation](https://support.google.com/merchants/answer/6150127?hl=en) | 真实商家身份、资质和可履行承诺，不误导合作/认证关系 |

Google 并没有对所有网站规定相同名字、相同数量的一套自定义页面。Skill 根据要求默认规划清晰的配送说明、独立退换退款页、联系入口、公司介绍、隐私与交易条款；其中具体信息义务、Google 最佳实践和地区法律须分别说明。FAQ/公司历史/保修等不能一概称为 Google 强制独立页。Terms/Privacy 的内容取决于实际交易、数据处理和适用市场，不能复制通用条款当作已核准法律文本。

## 按商品与市场补齐事实

以下是收集商家资料的清单，不是允许 AI 填默认承诺：

- 配送：发货地区/仓库、支持与排除的国家、处理时间与运输时间（工作日定义/截单时区）、可用方式、费用/门槛/偏远附加费、关税税费责任、追踪方式、延误/丢失/破损处理。数字商品、预售、大件、定制等另列适用范围。
- 退换/退款/取消：是否接受瑕疵和非瑕疵退货/换货、窗口及起算点、商品状态、适用例外、申请渠道、退回方法/地址取得方式、标签/运费承担、补货费、退款方式及处理时间、订单取消节点。没有政策也要明确真实规则；不能自行承诺免费退货或一律不退，地区要求另查。
- 隐私：经营主体与联系、实际收集字段和用途、实际启用的支付/物流/分析/营销/追踪服务、Cookie/同意机制、保留与共享/跨境处理、客户权利请求渠道。B2B 询盘数据同样纳入；不自动启用 Cookie、营销或追踪插件。
- 交易条款：真实销售主体、下单成立/改单取消、价格币种/税费、支付方式、适用产品与履约、争议联系和适用范围。管辖法、责任限制、消费者权利等根据经营地/目标市场当前官方法律另核验；不能从 Google 帮助页推导统一法定天数。
- 身份与信任：有效联系方法、公司与品牌关系、可公开地址/营业资料、真实资质与授权。Google 账户的商家地址/电话验证等不是做出 /contacts 就已经完成。
- 商品特性：卫生密封、个性定制、电池/危险品、易碎/大件、预售等只作为核查触发项；商品数据不会自动证明退货例外、认证或运输资质。

`requirements[]` 逐项关联角色（shipping/returns/privacy/terms/contact 等）、公开页 key、事实来源、状态（verified/missing/not_applicable）与理由。not_applicable 必须有业务/市场依据；不能为消除红项任意豁免关键政策。

## 资料不足与收尾

先查已有页面和配置，能复用的核实后沿用，缺失项一次汇总给商家。可先完成品牌/指南/布局与已知政策部分的本地草稿，`waiting_for_data` 页不公开、不写虚构数字、不挂空白链接。完成当前可执行部分后交付资料清单与续办位置，商家补交后增量完成。

检查结果分开：页面设计/内容完成、公开读取和跨页一致、结账/Feed/账户核验。仅生成条款页不能宣称“GMC 一定过审”。`gmcWebsiteReady` 只表达本轮网站内容核验；未检查的 GMC 账户、Feed 和购买流程始终标未核验，账户是否批准以 Google 实际状态为准。

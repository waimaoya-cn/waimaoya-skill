# Cookie意见征求（gcookie）

> 分类：plugin ｜ 关键词：Cookie意见征求、征求用户意见的底部弹窗

> 店铺类型：B2C / B2B ｜ 类型：基础应用 ｜ addons_type=1

## 功能简介

前台商城google等使用cookie，征求用户意见的底部弹窗

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/cookie/setting` | Cookie意见征求 |

## 操作步骤

### 关于Google Cookie

1.欧盟的新规，对于google等广告商使用cookie收集数据，需要得到用户的同意，因此需要在前台商城需要做一个底部弹窗Bar，让用户点击允许或者拒绝按钮，进而让用户决定是否允许google收集数据。如果没有这个弹窗，那么欧洲市场的客户的数据将会无法做`再营销`&`无法把受众回传到谷歌后台` (其他国家不受影响)

2.google-针对欧洲经济区 (EEA) 境内流量的意见征求模式：https://support.google.com/tagmanager/answer/13695607?hl=zh-Hans

3.google-网站上设置意见征求：https://developers.google.com/tag-platform/security/guides/consent?hl=zh-cn&consentmode=advanced#upgrade-consent-v2

4.为了灵活应对，系统做了灵活的配置，您可以决定只显示accept按钮（用户只能点击accept按钮），也可以显示Refuse按钮，但是用户点击refuse按钮的逻辑您可以自定义更改。

### 具体逻辑

1.商家端后台，进入cookie意见征求插件，您可以在这里进行详细的配置
- 启用国家：根据前台商城，访客的ip获取对应的国家地址，只有在这里国家范围内的访客，才会弹出cookie意见征求插件弹窗
- 允许用户拒绝：如果您设置隐藏拒绝按钮，那么前台商城将只显示Accept允许按钮。
- 点击拒绝按钮执行操作：点击该按钮，具体进行的操作逻辑。

2.配置弹窗中的文字

底部弹窗，左边是文字，右边是允许和禁止按钮。在左边的文字中，您可以挂上一个锚文本，作为超链接，指向一个自定义页面，用户点击锚文本将跳转到该自定义页面，在该自定义页面中您可以进行
更为详细的说明。

3.弹窗的颜色配置


## 常见问题

（暂无常见问题记录）

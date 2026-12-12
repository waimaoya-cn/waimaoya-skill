# 电商平台导流 (Thirdbuy)

> 子文档目录：`docs/thirdbuy/`。
> 插件：Addons Thirdbuy — 独立站商品详情页展示第三方平台按钮，引导访客前往 Amazon/Aliexpress/Shopee 等平台购物。

## 概念

通过独立站把访客导流到第三方电商平台：商品详情页显示平台按钮 → 点击弹窗留邮箱 → 获取平台优惠券 → 跳转第三方平台。

平台类型：14 种系统平台（whatsapp/amazon/aliexpress/shopee/alibaba/jd/tmall/lazada/shein/wish/ebay/walmart/temu/custom）+ 自定义平台（商家自建，含名称与 logo）。

## 核心要点

1. **配置**：show_type 展示方式（1默认/2弹窗）、popup_type 弹窗模式（1默认/2强制）、redirect_type 跳转（1当前页/2新tab）。
2. **平台**：从平台类型选简码 → add-platforms 批量添加 → update-platform 配置按钮颜色/优惠券文案（多语言，支持 `{title}` 占位符）/订阅。
3. **商品**：update-platform-product 关联商品 → 逐条设置 redirect_url、country_info（按国家跳转）、coupon_code。
4. **whatsapp_info** 仅 type=whatsapp 的平台填写。
5. **系统平台不可 save/delete**（仅自定义平台类型）。

## 使用流程

```
配置：get → set（展示/跳转模式）
平台类型：platform-type-list（系统+自定义）→ platform-types（下拉条）
自定义平台：platform-type-save（name/code/logo）→ platform-type-info → platform-type-delete
添加平台：platform-add-mutil（platform_types 简码数组）→ platform-list → platform-info → platform-update
排序：platform-sort（需包含全部平台）
关联商品：platform-product-list → platform-product-update（add/del）→ update-product-redirect-url / update-country-info / update-coupon / update-coupon-mutil
删除平台：platform-delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-thirdbuy/get` | GET | [get](./thirdbuy/get.md) |
| 保存配置 | `/api/skill/addons-thirdbuy/set` | POST | [set](./thirdbuy/set.md) |
| 平台-列表 | `/api/skill/addons-thirdbuy/get-platform-list` | GET | [platform-list](./thirdbuy/platform-list.md) |
| 平台-详细 | `/api/skill/addons-thirdbuy/get-platform-info` | GET | [platform-info](./thirdbuy/platform-info.md) |
| 平台-排序 | `/api/skill/addons-thirdbuy/sort-platform` | POST | [platform-sort](./thirdbuy/platform-sort.md) |
| 添加多个平台 | `/api/skill/addons-thirdbuy/add-platforms` | POST | [platform-add-mutil](./thirdbuy/platform-add-mutil.md) |
| 平台-更新 | `/api/skill/addons-thirdbuy/update-platform` | POST | [platform-update](./thirdbuy/platform-update.md) |
| 平台-删除 | `/api/skill/addons-thirdbuy/delete-platform` | POST | [platform-delete](./thirdbuy/platform-delete.md) |
| 平台-商品列表 | `/api/skill/addons-thirdbuy/get-platform-product-list` | GET | [platform-product-list](./thirdbuy/platform-product-list.md) |
| 平台-更新商品 | `/api/skill/addons-thirdbuy/update-platform-product` | POST | [platform-product-update](./thirdbuy/platform-product-update.md) |
| 平台-更新商品跳转链接 | `/api/skill/addons-thirdbuy/update-product-redirect-url` | POST | [platform-product-update-url](./thirdbuy/platform-product-update-url.md) |
| 平台-更新国家信息 | `/api/skill/addons-thirdbuy/update-country-info` | POST | [platform-update-country-info](./thirdbuy/platform-update-country-info.md) |
| 更新优惠券 | `/api/skill/addons-thirdbuy/update-product-coupon-code` | POST | [update-coupon](./thirdbuy/update-coupon.md) |
| 批量更新优惠券 | `/api/skill/addons-thirdbuy/update-mutil-product-coupon-code` | POST | [update-coupon-mutil](./thirdbuy/update-coupon-mutil.md) |
| 平台类型-列表 | `/api/skill/addons-thirdbuy/get-platform-type-list` | GET | [platform-type-list](./thirdbuy/platform-type-list.md) |
| 平台类型-下拉条 | `/api/skill/addons-thirdbuy/get-platform-types` | GET | [platform-types](./thirdbuy/platform-types.md) |
| 平台类型-详细 | `/api/skill/addons-thirdbuy/get-platform-type-info` | GET | [platform-type-info](./thirdbuy/platform-type-info.md) |
| 平台类型-保存 | `/api/skill/addons-thirdbuy/save-platform-type` | POST | [platform-type-save](./thirdbuy/platform-type-save.md) |
| 平台类型-删除 | `/api/skill/addons-thirdbuy/delete-platform-type` | POST | [platform-type-delete](./thirdbuy/platform-type-delete.md) |

## 注意事项

1. **platform-info 的 data.info 可能为 null**（id 不存在时返回 code=200 + info=null，不是错误）。
2. **platform-sort 需包含全部已添加平台**（含关闭的），否则未包含的平台排序可能被重置。
3. update-platform 的 type/position 传原值即可；custom_info/product_count 已废弃，接口不接收。
4. 多语言字段 `{name, lang_params}`；优惠券文案支持 `{title}` 占位符。
5. 自定义平台 logo 相对路径需用站点 api_base_url 拼接；图片上传走 base-images。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

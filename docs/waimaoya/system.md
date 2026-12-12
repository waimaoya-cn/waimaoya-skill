# WaiMaoYa 商家端后台系统菜单（system.json 字段说明）

> 数据文件：[system.json](system.json)（自动生成，勿手改）；入口：[waimaoya.md](../waimaoya.md)。
> 生成：在完整命令后追加 --system-router=<router/router/module 目录>。

## 顶层结构

顶层为对象，**key = 模块文件 identity**（products/quote/order/customer/shop/finance/addons/ai_menu/discount/setting/statistics/themeConfig），共 12 个一级菜单。

## 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| name | object | 一级菜单名称（多语言）：{text: 简体, lang_params: {en: 英文, tw: 繁体}}，key 映射见数据来源 |
| is_b2c | bool | 是否支持 B2C 店铺 |
| is_b2b | bool | 是否支持 B2B 店铺 |
| pages | array | 二级菜单页面列表 |

## pages 子项

| 字段 | 类型 | 说明 |
|------|------|------|
| path | string | 页面 URL（如 /order/audit/list），来自路由 path |
| is_b2c | bool | 是否支持 B2C 店铺 |
| is_b2b | bool | 是否支持 B2B 店铺 |
| name | object | 页面名称（二级菜单名）：{text: 简体, lang_params: {en: 英文, tw: 繁体}}，来自 site_lang_*.json |

## 模块清单（一级菜单）

| identity | 名称 | 页面数 | B2C | B2B | 说明 |
|------|------|----:|:---:|:---:|------|
| addons | 应用 | 1 | ✓ | ✓ |  |
| ai_menu | AI | 5 | ✓ | ✓ |  |
| customer | 顾客 | 6 | ✓ | ✓ |  |
| discount | 折扣 | 4 | ✓ | ✗ | 仅 B2C 店铺 |
| finance | 财务 | 3 | ✓ | ✓ |  |
| order | 订单 | 7 | ✓ | ✗ | 仅 B2C 店铺 |
| products | 商品 | 12 | ✓ | ✓ |  |
| quote | 询盘 | 3 | ✗ | ✓ | 仅 B2B 店铺 |
| setting | 设置 | 27 | ✓ | ✓ |  |
| shop | 店铺 | 9 | ✓ | ✓ |  |
| statistics | 数据 | 4 | ✓ | ✓ |  |
| themeConfig | 装修配置 | 2 | ✓ | ✓ | 装修配置 |

## 二级菜单店铺类型规则

| 模块 | 规则 |
|------|------|
| shop / customer / addons / finance / themeConfig / ai_menu | 全部 B2C+B2B |
| order / discount | 全部仅 B2C |
| quote | 全部仅 B2B |
| products | /products/reviews* 仅 B2C，其余 B2C+B2B |
| statistics | /statistics/order、/statistics/product/data 仅 B2C，其余 B2C+B2B |
| setting | /setting/shopInfo/base-B2B 仅 B2B；payment/trade/tax/country/shipping 相关页仅 B2C；其余 B2C+B2B |

## 数据来源与生成

1. 路由源：router/router/module/*.js（每个文件 = 一级菜单，children = 二级菜单页面）；
2. 一级菜单 name key 映射：products=product、quote=enquiry、order=order、customer=customer、shop=shop、finance=finance、addons=addon、discount=discount、setting=setting、statistics=data（ai_menu/themeConfig 无官方 key，保留中文）；
2. 页面 name key = 路由 name 字段（如 pending_audit_order）；
3. 语言包：site_lang_cn / site_lang_en / site_lang_tw.json → 简体/英文/繁体文本（缺失回退路由注释）。

## 扩展约定

- 模块介绍/使用分篇：docs/waimaoya/system/<identity>.md（手工维护，生成器不覆盖），约定见 system/README.md。

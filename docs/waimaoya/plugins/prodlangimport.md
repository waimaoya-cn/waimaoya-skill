# 商品多语言导入（prodlangimport）

> 分类：plugin ｜ 关键词：商品多语言导入、导入商城系统

> 店铺类型：B2C / B2B ｜ 类型：同步工具 ｜ addons_type=1

## 功能简介

多语言格式的商品csv表格，导入商城系统

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/prod-lang-import` | 商品多语言导入 |

## 操作步骤

### 说明

> 商品多语言数据，csv表格导入

### 多语言csv表格导入

1.表格格式：csv表格

2.表格编码：必须UTF-8格式，否则导入会出问题。参看：[waimaoya 如何设置csv文件编码](../misc/faq.md)

### 表格字段说明

本功能是在系统本身的导入功能的基础上开发的，支持多语言数据导入

一：.多语言字段：
- title：产品标题
- sub title：产品副标题
- body html：产品描述
- meta title：产品 meta title
- meta keywords：产品 meta keywords
- meta description：产品 meta description

二.字段格式：多语言字段，json数据格式，如下图

由于商品的body_html包含的内容混杂，将body_html的值设置为json会出现csv格式错乱问题，因此进行了更改
- 第39列（最后一列，加入了lang_code语言简码），对于商品，第一行default是默认语言，然后第2行是多语言，依次第3行，第4行，类似于产品图片列
- title列，第一行是default语言的title，第2行，是对应lang_code语言简码的title，依次是其他语言的title
- sub title, body html, meta title, meta keywords, meta description 这几个字段和title类型
- 详细您可以参看一下示例表格

三：规格字段
- Option1 Name
- Option1 Value
- Option2 Name
- Option2 Value
- Option3 Name
- Option3 Value

说明：这几个字段是json格式，格式如下：
- default: 默认语言对应的值
- languages：多语言对应的值

```
{
    "default": "Color",
    "languages": {
        "en": "Color",
        "tw": "\u984f\u8272",
        "ru": "",
        "pt": "",
        "nl": "",
        "ko": "Color ko",
        "es": "Color",
        "de": "Farbe"
    }
}
```

3.其他的字段和系统的商品导入是完全一样的：[WaiMaoYa 商品导入导出](../system/products.md)

### 表格导入

1.进入商品多语言导入插件

2.表格编辑完成后，仔细检查一下表格格式，和系统的示例csv表格核对一下格式，是否正确，无误后可以进行导入


## 常见问题

- 问题。参看：[waimaoya 如何设置csv文件编码](../misc/faq.md)
- 问题，因此进行了更改

## 相关功能

- [waimaoya 如何设置csv文件编码](../misc/faq.md) — waimaoya如何设置logo，以及背景图
- [WaiMaoYa 商品导入导出](../system/products.md) — 商品管理：商品列表、专辑、回收站、导入导出等。


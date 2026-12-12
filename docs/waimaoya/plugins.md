# WaiMaoYa 插件详情表（plugins.json 字段说明）

> 数据文件：[plugins.json](plugins.json)（自动生成，勿手改）；入口：[waimaoya.md](../waimaoya.md)。
> 生成命令：node scripts/proxy/gen-waimaoya-docs.js <sql文件> --router=<addons路由目录> --menu=<菜单目录> --lang=<语言json目录>

## 顶层结构

顶层为对象，**key = 插件 identity**（与 `PLUGIN_TABLE_FROM_EXPORT.identity` 一致），共 160 项（148 插件 + 12 模板类型）。

## 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| identity | string | 插件标识（对象 key），对应 PLUGIN_TABLE_FROM_EXPORT.identity、API 路径 addons-<identity> 前缀 |
| name | string | 插件名称（简体中文，来自 PLUGIN_TABLE_FROM_EXPORT.name，i18n JSON 已解码） |
| addons_type | int | 1=插件，2=模板类型 |
| type | int | 插件类型编码（见下表） |
| description | string | 插件描述（PLUGIN_TABLE_FROM_EXPORT.description，i18n JSON 已解码） |
| is_b2c | bool | 是否支持 B2C 店铺（shop_type 含 10） |
| is_b2b | bool | 是否支持 B2B 店铺（shop_type 含 20） |
| pages | array | 页面列表（来自 addons 前端路由；无路由文件的插件无此字段） |

## pages 子项

| 字段 | 类型 | 说明 |
|------|------|------|
| path | string | 页面 URL（/addons/<identity>/...），来自路由文件 path |
| name | string / object | 页面名称（菜单名）。有菜单匹配时为多语言对象 {text, lang_params:{en,tw}}；未匹配菜单时为字符串回退 |

## 编码说明

### addons_type

| 值 | 含义 | 数量 |
|---:|------|----:|
| 1 | 插件 | 148 |
| 2 | 模板类型 | 12 |

### type

| 值 | 含义（官方） | 数量 |
|---:|------|----:|
| 1 | 基础应用 | 31 |
| 2 | 功能增强 | 55 |
| 3 | 营销推广 | 13 |
| 5 | 同步工具 | 12 |
| 7 | 模板 | 12 |
| 8 | 行业定制 | 7 |
| 9 | 收款支付 | 7 |
| 10 | 订单物流 | 6 |
| 11 | AI-人工智能 | 17 |

## 数据来源与生成

1. `PLUGIN_TABLE_FROM_EXPORT` 表（SQL dump）：identity / name / addons_type / type / description；
2. addons 前端路由（router/router/module/addons）：页面 path 与 perm；identity 判定 = 文件名归一化（去 .js/_addon、忽略大小写）命中优先，未命中按 perm 第一个点前前缀；
3. 菜单（menu/addons）：path → name key（页面名称翻译 key）；
4. 语言包（site_lang_cn / site_lang_en / site_lang_tw.json）：name key → 简体/英文/繁体文本。

## 扩展约定

- 可选扩展：如需为某插件补充介绍/使用，新建 docs/waimaoya/plugins/<identity>.md（如 plugins/google.md），目录约定见 plugins/README.md；此类手工分篇不会被生成器覆盖。当前尚无任何分篇，按需创建。
- 数据更新后重新生成（完整命令见文首）；不带 --menu/--lang 时页面 name 保持字符串。

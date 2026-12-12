# 店铺信息 (Shop Info)

> API 均挂载在 `/api/skill/base/` 下。详细参数见子文档 `docs/shop-info/`。

## API 一览

### 店铺配置（返回店铺已启用的配置，非系统全部）

| 操作 | 路径 | 方法 | 说明 | 子文档 |
|------|------|:---:|------|--------|
| 渲染预览凭证 | `/api/skill/base/get-render-preview-token` | POST | 4小时有效，不修改缓存开关 | [render_preview_token.md](./shop-info/render_preview_token.md) |
| 店铺基本信息 | `/api/skill/base/init` | GET | 店铺ID/类型/插件列表 | [init.md](./shop-info/init.md) |
| 语言列表 | `/api/skill/base/get-shop-languages` | POST | 店铺已启用的语言 | [languages.md](./shop-info/languages.md) |
| 货币列表 | `/api/skill/base/get-shop-currencys` | POST | 店铺已启用的货币 | [currencies.md](./shop-info/currencies.md) |
| 时区列表 | `/api/skill/base/get-timezone-list` | POST | 所有可用时区 | [timezone.md](./shop-info/timezone_list.md) |
| 模板 layout | `/api/skill/base/get-template-types` | POST | 指定页面的可用布局 | [template-types.md](./shop-info/template_types.md) |
| 刷新缓存 | `/api/skill/base/reflush-shop-cache` | GET | 刷新系统 + Cloudflare 缓存 | [refresh-cache.md](./shop-info/reflush_cache.md) |

### 全局数据（返回系统内置的固定数据，无参 GET）

| 操作 | 路径 | 方法 | 说明 | 子文档 |
|------|------|:---:|------|--------|
| 国家与省份 | `/api/skill/base/get-country-list` | GET | ISO 代码 + 省份 | [country-list.md](./shop-info/country_list.md) |
| 电话区号 | `/api/skill/base/get-phone-codes` | GET | 国际电话区号 | [phone-codes.md](./shop-info/phone_codes.md) |
| 欧洲国家简码 | `/api/skill/base/get-europe-country-codes` | GET | 欧洲国家 ISO 代码 | [europe-countries.md](./shop-info/europe_countries.md) |
| 网站基础 URL | `/api/skill/base/get-site-base-url` | GET | 附件/后台/API/前台 URL | [site-url.md](./shop-info/site_base_url.md) |
| 页面类型 | `/api/skill/base/page-types` | GET | 前台全部页面类型信息 | [page-types.md](./shop-info/page_types.md) |

---

## 店铺配置

### 语言列表

`POST /api/skill/base/get-shop-languages` — [详细](./shop-info/languages.md)

返回 `shop_base_language_code` + `shop_language_list[]`（`code` `full_code` `currency_code` `country_code` `browser_code` 等）。

> 只返回后台已启用的语言。`shop_base_language_code` 为默认语言简码。

```bash
node scripts/proxy/api-call.js POST /api/skill/base/get-shop-languages
```

### 货币列表

`POST /api/skill/base/get-shop-currencys` — [详细](./shop-info/currencies.md)

返回 `shop_base_currency_code` + `shop_currency_list[]`（`code` `symbol` `currency_symbol_pos` 等）。

```bash
node scripts/proxy/api-call.js POST /api/skill/base/get-shop-currencys
```

### 时区列表

`POST /api/skill/base/get-timezone-list` — [详细](./shop-info/timezone_list.md)

返回 `data[]`（`key` `label`）。`key` 可直接用于 [系统基本设置-获取](./system-settings/basic_get.md) 的 `timezone` 字段。

```bash
node scripts/proxy/api-call.js POST /api/skill/base/get-timezone-list
```

### 模板 layout

`POST /api/skill/base/get-template-types` — [详细](./shop-info/template_types.md)

| 参数 | 可选值 |
|------|--------|
| `page_type` | `product` / `collection` / `page` / `blog_collection` / `blog_article` |

返回 `data.template_types[]`。

```bash
node scripts/proxy/api-call.js POST "/api/skill/base/get-template-types?page_type=product"
```

### 刷新缓存

`GET /api/skill/base/reflush-shop-cache` — [详细](./shop-info/reflush_cache.md)

无参数。刷新店铺整体缓存。缓存模式通过 [系统配置-缓存设置-获取](./system-settings/cache_get.md) / [保存](./system-settings/cache_set.md) 控制。

```bash
node scripts/proxy/api-call.js GET /api/skill/base/reflush-shop-cache
```

---

## 全局数据

### 国家与省份

`GET /api/skill/base/get-country-list` — [详细](./shop-info/country_list.md)

**何时用**：结账页地址选择；需要 ISO 国家代码时。

返回 `data[]`，每项含 `code`（ISO 3166-1 alpha-2）`provinces[]`。`code` 可用于 [国家设置-获取](./system-settings/country_get.md) / [保存](./system-settings/country_set.md) 的 `countrys` / `sorts`。

```bash
node scripts/proxy/api-call.js GET /api/skill/base/get-country-list
```

### 电话区号

`GET /api/skill/base/get-phone-codes` — [详细](./shop-info/phone_codes.md)

**何时用**：注册/结账页手机区号下拉。

```bash
node scripts/proxy/api-call.js GET /api/skill/base/get-phone-codes
```

### 欧洲国家简码

`GET /api/skill/base/get-europe-country-codes` — [详细](./shop-info/europe_countries.md)

**何时用**：欧洲市场相关功能的国家筛选。

```bash
node scripts/proxy/api-call.js GET /api/skill/base/get-europe-country-codes
```

### 网站基础 URL

`GET /api/skill/base/get-site-base-url` — [详细](./shop-info/site_base_url.md)

**何时用**：获取站点各类型 URL；拼接完整图片地址时参考 `attachment_url`。

```bash
node scripts/proxy/api-call.js GET /api/skill/base/get-site-base-url
```

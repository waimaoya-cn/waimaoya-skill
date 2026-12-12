# 支付安全徽标 (Securepay)

> 子文档目录：`docs/securepay/`。
> 插件：Addons securepay — 在商品详情页显示**安全徽标**和**网站安全**信息，提高用户信任度；另外加入**安全信息弹窗**，如果网站有第三方安全认证，可以加入认证页面的链接。


## 插件介绍

在商品详情页显示**安全徽标**和**网站安全**信息，提高用户信任度；另外加入**安全信息弹窗**，如果网站有第三方安全认证，可以加入认证页面的链接。

插件包含两大功能模块：

1. **信任徽标**：在 3 个页面展示支付信任图标（商品详情页、购物车页面、订单结账页面）。
2. **网站安全**：给前台商城加入安全信息，增强用户对网站的信赖（全局设置 + 弹窗设置 + 各页面详细配置）。

## 核心逻辑

### 1. 信任徽标

信任徽标支持在 **3 个页面**展示：

1. 商品详情页
2. 购物车页面
3. 订单结账页面

**商家端后台：**

1. 信任徽章列表：您可以为每一个页面创建一个或者多个信任徽章组合。
2. 创建信任徽章：编辑完成后保存即可。

**前台商城查看：** 商品详情页、购物车页面、订单结账页面展示信任徽章。

### 2. 网站安全

网站安全是指给前台商城加入一些安全信息，增强用户对网站的信赖，包含：

1. **全局设置**（安全标题、图标、主题色）
2. **弹窗设置**（点击安全标识后显示的弹窗内容）
3. **各个页面的详细配置**（如商品详情页的安全文案）

## API 全景图

### 信任徽章（trust-badge）

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [信任徽章-列表](./securepay/trust-badge-list.md) | GET `trust-badge-list` | 信任徽章列表（分页） |
| [信任徽章-详细](./securepay/trust-badge-info.md) | GET `trust-badge-info` | 信任徽章详细 |
| [信任徽章-保存](./securepay/trust-badge-save.md) | POST `trust-badge-save` | 创建/编辑信任徽章 |
| [信任徽章-删除](./securepay/trust-badge-delete.md) | POST `trust-badge-delete` | 删除信任徽章（ids 批量） |
| [信任徽章-icon图标列表](./securepay/trust-badge-icon-list.md) | GET `get-trust-badge-icon-list` | 获取可选图标列表 |

### 网站安全-全局配置（site-secure）

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [网站安全-获取配置](./securepay/site-secure-get.md) | GET `site-secure-get` | 获取全局设置（标题、图标、颜色） |
| [网站安全-保存配置](./securepay/site-secure-set.md) | POST `site-secure-set` | 保存全局设置 |

### 网站安全-弹窗配置（site-secure-popup）

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [网站安全-弹窗-获取配置](./securepay/site-secure-popup-get.md) | GET `site-secure-popup-get` | 获取弹窗配置 |
| [网站安全-弹窗-保存配置](./securepay/site-secure-popup-set.md) | POST `site-secure-popup-set` | 保存弹窗配置 |

### 网站安全-页面配置（site-secure-list/save）

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [网站安全-页面类型](./securepay/site-secure-get-page-types.md) | GET `get-site-secure-types` | 获取页面类型列表（all/product/cart/checkout/account） |
| [网站安全-列表](./securepay/site-secure-list.md) | GET `site-secure-list` | 各页面安全配置列表 |
| [网站安全-详细](./securepay/site-secure-info.md) | GET `site-secure-info?id=` | 页面安全配置详细（独立详情接口，按 id 返回单条配置） |
| [网站安全-保存](./securepay/site-secure-save.md) | POST `site-secure-save` | 保存页面安全配置（只更新不创建，id 必填） |

## 使用流程

### 信任徽章

1. 调用 [信任徽章-icon图标列表](./securepay/trust-badge-icon-list.md) 获取可选图标。
2. 调用 [信任徽章-保存](./securepay/trust-badge-save.md) 创建徽章（指定 page_type：product/cart/checkout）。
3. 调用 [信任徽章-列表](./securepay/trust-badge-list.md) 查看；编辑先 [详细](./securepay/trust-badge-info.md) 再保存；删除用 [删除](./securepay/trust-badge-delete.md)。

### 网站安全

1. [获取配置](./securepay/site-secure-get.md) / [保存配置](./securepay/site-secure-set.md)：配置全局标题、图标、颜色。
2. [弹窗-获取配置](./securepay/site-secure-popup-get.md) / [弹窗-保存配置](./securepay/site-secure-popup-set.md)：配置点击安全标识后的弹窗内容。
3. [页面类型](./securepay/site-secure-get-page-types.md) → [列表](./securepay/site-secure-list.md)（得到 id）→ [详细](./securepay/site-secure-info.md) → [保存](./securepay/site-secure-save.md)：配置各页面的安全文案（**注意：该保存接口只更新不创建，id 必填**）。

## 字段联动关系

### page_type × title 结构对照（网站安全-保存）

| page_type | 页面 | title 结构 | 说明 |
|------|------|------|------|
| account | 登录注册页 | 数组（1~3 个元素） | 每个元素：title + description + lang_params（登录/注册等认证点） |
| product | 商品详情页 | 数组（1~3 个元素） | 每个元素：title + description + lang_params（安全认证点） |
| cart | 购物车 | 对象 | name + lang_params（单文案） |
| checkout | 结账 | 对象 | name + lang_params（单文案） |
| all | 所有页面 | 对象 | name + lang_params（单文案） |

> account 与 product 的 title 结构一致：均为数组（1~3 个元素），每个元素含 title、description、lang_params。

### 两个模块的 page_type 枚举区分

| 模块 | page_type 可选值 |
|------|------|
| 信任徽章（trust-badge） | checkout、cart、product（仅 3 个页面） |
| 网站安全（site-secure） | all、product、cart、checkout、account（5 种） |

## 字段速查总表

### 信任徽章（trust-badge-save）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | int | 否 | 徽章 ID（编辑时传，创建不传） |
| name | string | 否 | 方案名称（仅后台使用） |
| status | int | 是 | 1开启，2关闭 |
| title | object | 是 | 标题，多语言 |
| icon | array | 否 | 图标路径数组（icon 列表获取） |
| weight | int | 是 | 权重，越大优先级越高 |
| size_type | int | 是 | 1常规，2小，3大（仅 PC 端） |
| width_type | int | 是 | 1自动铺满，2限制最大宽度 |
| width_max | string | 否 | width_type=2 时有效（px） |
| align_type | int | 是 | width_type=2 时生效：1左，2中，3右 |
| icon_type | int | 是 | 1无边框，3有边框 |
| title_color | string | 否 | 标题颜色 |
| client_type | array | 否 | 1 PC，2 移动，3 平板（多选），建议传全 |
| page_type | string | 否 | checkout / cart / product |
| show_detail_type | int | 是 | 1开启显示详情，2关闭 |
| detail_url | string | 否 | show_detail_type=1 时有效（http） |
| detail_title | object | 否 | show_detail_type=1 时有效，多语言 |

### 网站安全-全局（site-secure-set）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | object | 是 | 安全标题，多语言 |
| icon | string | 是 | 1~8 数字编号，代表不同图标 |
| color | string | 是 | 主题色 |

### 网站安全-弹窗（site-secure-popup-set）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| popup_status | int | 是 | 1开启，2关闭 |
| popup_description | object | 是 | 描述内容，多语言 |
| popup_title_text | object | 是 | 已认证文案，多语言 |
| popup_copywriting | array | 是 | 自定义文案行（多语言） |
| popup_detail_show | int | 是 | 1开启锚文本，2关闭 |
| popup_detail_show_a | object | 条件必填 | 锚文本文字，多语言（=1 时必填） |
| popup_detail_show_url | string | 条件必填 | 锚文本 URL（=1 时必填，http） |

### 网站安全-页面配置（site-secure-save）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | int | 是 | 配置 ID（只更新不创建） |
| status | int | 是 | 1开启，2关闭 |
| page_type | string | 是 | all / product / cart / checkout / account |
| client_type | array | 是 | 1 PC，2 移动，3 平板（多选） |
| title | object/array | 是 | 结构随 page_type 变化（见上方对照表） |

## 注意事项

1. **网站安全-保存**（site-secure-save）比较特殊：**不支持创建，只可以更新**，因此参数 `id` 必填。
2. **网站安全-详细**为独立接口：`site-secure-info?id=6`（按 id 返回单条配置），`id` 从 [网站安全-列表](./securepay/site-secure-list.md) 获取。
3. 信任徽章 `page_type` 可选值：checkout（结账页）、cart（购物车）、product（商品详情页）。
4. 网站安全 `page_type` 可选值：all（所有页面）、product（商品详情页）、cart（购物车）、checkout（结账）、account（登录注册）。
5. `client_type` 显示端口：1 PC 端，2 移动端，3 平板端（多选数组）。
6. 多语言字段语言 key 通过 [店铺支持的多语言列表](./shop-info/languages.md) 获取。
7. 信任徽章的图标路径为相对路径，可通过 [得到网站基础URL](./shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。


# 订单发票invoice (Orderinvoice)

> 子文档目录：`docs/orderinvoice/`。
> 插件：Addons orderinvoice — 订单发票（invoice）**：针对**已支付**的订单，生成 pdf 格式的 invoice 文件，用户可以下载 pdf 文件到本地，用于发送给支付渠道以及其他用途。


## 插件介绍

**订单发票（invoice）**：针对**已支付**的订单，生成 pdf 格式的 invoice 文件，用户可以下载 pdf 文件到本地，用于发送给支付渠道以及其他用途。

## 核心逻辑

### 1. 发票生成原理

发票 invoice pdf 文件是通过 **html 模版**生成的，流程如下：

- 先在插件中填写 **html + liquid 语法** 的文字模版内容（可直接使用系统默认模版）。
- 模版默认语言是英文；如果需要日语、法语等其他语言，需要自己修改模版内容的文字。
- 模版编辑页面提供**效果预览**按钮，可查看具体效果（如果修改了模版内容，需要**先保存**，再预览）。

### 2. 发票下载

- 前往**订单管理页面**，进行订单的 invoice pdf 文件下载。
- 如果填写了备注内容，发票的 **NOTES / MEMO** 部分将显示填写的备注信息。
- 如果订单商品数量很多，将**自动分页**，多出来的内容放到 pdf 文件的第二页。
- 发票文件的命名格式为：`INVOICE-D311636989155675.pdf`，其中 `D311636989155675` 为订单编号。

### 3. 使用流程

1. 进入插件，开启配置，并填写商家信息（公司名称、邮箱、地址、邮编、国家简码、省简码、城市）→ [获取配置](./orderinvoice/get.md) / [保存配置](./orderinvoice/set.md)。
2. 编辑发票 html 模版（可使用默认模版，或按需修改为日语、法语等其他语言）→ [获取模版](./orderinvoice/get-html-theme.md) / [保存模版](./orderinvoice/save-html-theme.md) / [默认模版](./orderinvoice/get-default-html-theme.md)。
3. 保存后通过**效果预览**确认样式 → [生成发票html模版](./orderinvoice/generate-html-theme.md)（传真实订单渲染）或 [发票html模版示例](./orderinvoice/example.md)（查看系统示例）。
4. 前往订单管理页面，下载订单的 invoice pdf 文件（pdf 下载为后台功能，非本插件 API）。

## API 全景图

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [订单发票invoice-获取配置](./orderinvoice/get.md) | GET `addons-orderinvoice/get` | 获取插件配置（开启状态、商家信息） |
| [订单发票invoice-保存配置](./orderinvoice/set.md) | POST `addons-orderinvoice/set` | 保存插件配置 |
| [订单发票invoice-获取发票html模版](./orderinvoice/get-html-theme.md) | GET `addons-orderinvoice/get-invoice-html-theme` | 获取当前保存的发票 html 模版 |
| [订单发票invoice-保存发票html模版](./orderinvoice/save-html-theme.md) | POST `addons-orderinvoice/set-invoice-html-theme` | 保存发票 html 模版 |
| [订单发票invoice-默认发票html模版](./orderinvoice/get-default-html-theme.md) | GET `addons-orderinvoice/get-default-invoice-html` | 获取系统默认发票 html 模版 |
| [订单发票invoice-生成发票html模版](./orderinvoice/generate-html-theme.md) | POST `addons-orderinvoice/generate-order-invoice-html` | 根据订单数据渲染发票 html（效果预览用） |
| [订单发票invoice-发票html模版示例](./orderinvoice/example.md) | GET `addons-orderinvoice/get-example-order-invoice-html` | 获取发票 html 模版示例（含示例订单数据） |

## 模版变量说明

发票 html 模版使用 liquid 语法，常用变量如下：

| 变量 | 说明 |
|------|------|
| `company_name` / `company_address` / `company_email` | 商家信息，直接来自插件配置（公司名称、地址、邮箱） |
| `company_city_state_zip` | **系统组合字段**：城市, 省, 邮编（如 `New York, New York, 10001`），由配置的 company_city + company_state_code（省全称）+ company_zip 组合生成 |
| `company_country_name` | **系统转换字段**：国家完整名称（如 `United States`），由配置的 company_country_code（US）自动转换 |
| `order.shippingAddress.first_name` / `last_name` / `address_1` / `address_2` / `city` / `province_name` / `zip` / `country_name` | 收货人信息（姓名、地址、城市、省、邮编、国家） |
| `order.customer_email` | 顾客邮箱 |
| `order.order_number` | 订单编号 |
| `order.recalled_at` | 成功下单时间（召回成功时间），即订单字段 `recall_status` 更改为 `3` 时的时间 |
| `order.symbol` | 货币符号 |
| `order.curr_grand_total` | 订单总额 |
| `order.items` | 订单商品列表，循环 `line.product_title` / `line.variant_title` / `line.qty` / `line.curr_price` / `line.curr_row_price` |
| `order_note` | 订单备注（填写后显示在 NOTES / MEMO 部分） |
| `order.curr_subtotal` / `curr_shipping_total` / `curr_tax` / `curr_insurance` / `curr_tips` / `curr_subtotal_with_discount` | 小计 / 运费 / 税费 / 保险费用 / 小费 / 折扣 |

## 字段速查总表

### 配置字段（get / set）

| 字段 | 类型 | 说明 |
|------|------|------|
| status | int | 开启状态：1开启，2关闭 |
| company_name | string | 公司名称 |
| company_email | string | 公司邮箱 |
| company_address | string | 公司详细地址 |
| company_zip | string | 邮编 |
| company_country_code | string | 国家简码（如 US） |
| company_state_code | string | 省简码（如 NY） |
| company_city | string | 城市 |

### 模版字段（get-invoice-html-theme / set-invoice-html-theme / get-default-invoice-html）

| 接口 | 请求字段 | 返回字段 |
|------|------|------|
| 获取发票html模版 | 无 | `invoice_html`（当前保存的模版内容） |
| 保存发票html模版 | `invoice_html` | 空数组 |
| 默认发票html模版 | 无 | `invoice_default_html`（系统默认模版内容） |

### 渲染字段（generate / example）

| 接口 | 请求字段 | 返回字段 |
|------|------|------|
| 生成发票html模版 | `order_number`（必填）、`order_note`（选填） | `invoice_default_html`（渲染后的发票 html）+ `orderInfo`（订单数据） |
| 发票html模版示例 | 无 | `invoice_default_html`（示例渲染 html）+ `orderInfo`（示例订单数据） |

> 注意：generate / example 返回的 `invoice_default_html` 字段名虽与默认模版接口相同，但实际内容是**渲染后的发票 html**（liquid 变量已替换为订单真实数据），并非默认模版。

## 配置字段与模版变量映射

| 配置字段（get/set） | 模版变量 | 说明 |
|------|------|------|
| company_name | `{{ company_name }}` | 直接映射 |
| company_address | `{{ company_address }}` | 直接映射 |
| company_email | `{{ company_email }}` | 直接映射 |
| company_city + company_state_code + company_zip | `{{ company_city_state_zip }}` | 系统组合为"城市, 省, 邮编" |
| company_country_code | `{{ company_country_name }}` | 系统转换为国家全称 |
| —（订单数据） | `{{ order.* }}`、`{{ order_note }}` | 来自订单，见 [生成发票html模版](./orderinvoice/generate-html-theme.md) |

## 注意事项

1. 保存配置、保存模版均为**全量更新**：先通过对应获取接口查询当前内容，修改后再提交。
2. 模版内容为 html + liquid 语法，修改后需**先保存**再点击"效果预览"查看效果。
3. 发票 pdf 仅针对**已支付**订单生成。
4. pdf 文件下载在**订单管理页面**操作（后台功能），本插件 API 负责配置、模版编辑与效果预览（渲染 html）。
5. 保存配置接口（set）8 个字段均为必填，缺省字段时会将对应配置写入 null，提交时必须传全；保存模版接口（set-invoice-html-theme）传空不会清空已有模版。

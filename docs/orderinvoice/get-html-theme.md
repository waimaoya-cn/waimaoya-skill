# 订单发票invoice-获取发票html模版

> 路径：`GET /api/skill/addons-orderinvoice/get-invoice-html-theme`
> 获取当前保存的发票 html 模版内容（html + liquid 语法）。发票 pdf 文件即通过该模版渲染生成。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "invoice_html": "<div>\r\n <h2>BILL FROM:</h2>\r\n {% if company_name %}\r\n <div>{{ company_name }}</div>\r\n {% endif %}\r\n\r\n {% if company_address %}\r\n <div>{{ company_address }}</div>\r\n {% endif %}\r\n\r\n {% if company_city_state_zip %}\r\n <div>{{ company_city_state_zip }}</div>\r\n {% endif %}\r\n\r\n {% if company_country_name %}\r\n <div>{{ company_country_name }}</div>\r\n {% endif %}\r\n\r\n {% if company_email %}\r\n <div>{{ company_email }}</div>\r\n {% endif %}\r\n\r\n <br><br>\r\n <div style=\"margin-bottom:50px;border-bottom:1px solid #D2D5D9\"></div>\r\n <br>\r\n\r\n <h2>BILL TO:</h2>\r\n <div style=\"display: flex;width: 100%;\">\r\n <div style=\"width: 65%;\">\r\n <div>{{ order.shippingAddress.first_name }} {{ order.shippingAddress.last_name }}</div>\r\n <div>{{ order.shippingAddress.address_1 }} {{ order.shippingAddress.address_2 }}</div>\r\n <div>{{ order.shippingAddress.city }},{{ order.shippingAddress.province_name }},{{ order.shippingAddress.zip }}</div>\r\n <div>{{ order.shippingAddress.country_name }}</div>\r\n <div>{{ order.customer_email }}</div>\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>INVOICE: <span>{{ order.order_number }}</span></div>\r\n <div>INVOICE DATE:<span>{{ order.recalled_at }}</span></div>\r\n <div class=\"highlight\">AMOUNT DUE: <span>{{ order.symbol }}{{ order.curr_grand_total }}</span></div>\r\n </div>\r\n </div>\r\n\r\n <table style=\"width: 100%;margin-top:110px;\">\r\n <thead>\r\n <tr>\r\n <th style=\"width: 35%;\">Item</th>\r\n <th style=\"width: 25%;\">Description</th>\r\n <th>Quantity</th>\r\n <th>Unit Cost</th>\r\n <th>Line Total</th>\r\n </tr>\r\n </thead>\r\n <tbody>\r\n {% for line in order.items %}\r\n <tr>\r\n <td>{{ line.product_title }}</td>\r\n <td>{{ line.variant_title }}</td>\r\n <td>{{ line.qty }}</td>\r\n <td>{{ order.symbol }}{{ line.curr_price }}</td>\r\n <td>{{ order.symbol }}{{ line.curr_row_price }}</td>\r\n </tr>\r\n {% endfor %}\r\n\r\n </tbody>\r\n </table>\r\n\r\n <br><br>\r\n\r\n <div id=\"table-bottom-total\" style=\"display: flex;width: 100%; min-height: 200px;\">\r\n <div style=\"width: 65%;padding-right: 30px;\" class=\"order-note\">\r\n {% if order_note %}\r\n <h2>NOTES / MEMO:</h2>\r\n {{ order_note }}\r\n {% endif %}\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>SUBTOTAL: <span>{{ order.symbol }}{{ order.curr_subtotal }}</span></div>\r\n <div>SHIPPING COST: <span>{{ order.symbol }}{{ order.curr_shipping_total }}</span></div>\r\n\r\n {% if order.curr_tax %}\r\n <div>TAX: <span>{{ order.symbol }}{{ order.curr_tax }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_insurance %}\r\n <div>INSURANCE FEE: <span>{{ order.symbol }}{{ order.curr_insurance }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_tips %}\r\n <div>ORDER TIPS: <span>{{ order.symbol }}{{ order.curr_tips }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_subtotal_with_discount %}\r\n <div>DISCOUNT: <span>- {{ order.symbol }}{{ order.curr_subtotal_with_discount }}</span></div>\r\n {% endif %}\r\n\r\n <div class=\"highlight\">TOTAL: <span>{{ order.symbol }}{{ order.curr_grand_total }}</span></div>\r\n </div>\r\n\r\n </div>\r\n</div>\r\n"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.invoice_html` | string | 发票 html 模版内容（html + liquid 语法），即生成 pdf 的模版 |
| `message` | string | 提示信息 |

## 模版变量说明

模版中可使用的 liquid 变量：

| 变量 | 说明 |
|------|------|
| `company_name` / `company_address` / `company_email` | 商家信息，直接来自插件配置（公司名称、地址、邮箱），用于 BILL FROM 部分 |
| `company_city_state_zip` | **系统组合字段**：城市, 省, 邮编（如 `New York, New York, 10001`），由配置的 company_city + company_state_code（省全称）+ company_zip 组合生成 |
| `company_country_name` | **系统转换字段**：国家完整名称（如 `United States`），由配置的 company_country_code（US）自动转换 |
| `order.shippingAddress.*` | 收货人信息：`first_name`、`last_name`、`address_1`、`address_2`、`city`、`province_name`、`zip`、`country_name` |
| `order.customer_email` | 顾客邮箱 |
| `order.order_number` | 订单编号 |
| `order.recalled_at` | 成功下单时间（召回成功时间），即订单字段 `recall_status` 更改为 `3` 时的时间 |
| `order.symbol` | 货币符号 |
| `order.items` | 订单商品列表，循环变量 `line`：`product_title`、`variant_title`、`qty`、`curr_price`、`curr_row_price` |
| `order_note` | 订单备注（填写后显示在 NOTES / MEMO 部分） |
| `order.curr_subtotal` / `curr_shipping_total` / `curr_tax` / `curr_insurance` / `curr_tips` / `curr_subtotal_with_discount` / `curr_grand_total` | 小计 / 运费 / 税费 / 保险费用 / 小费 / 折扣 / 总额 |

## 注意

1. 模版默认语言是英文；如需日语、法语等其他语言，需要自己修改模版内容的文字。
2. 修改模版内容后需**先保存**，再点击"效果预览"查看效果。
3. 保存模版使用 [订单发票invoice-保存发票html模版](./save-html-theme.md) 接口；如需恢复系统默认模版，可参考 [订单发票invoice-默认发票html模版](./get-default-html-theme.md)。


## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderinvoice/get-invoice-html-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

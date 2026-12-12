# 订单发票invoice-默认发票html模版

> 路径：`GET /api/skill/addons-orderinvoice/get-default-invoice-html`
> 获取系统默认的发票 html 模版内容（html + liquid 语法）。默认模版为英文，可作为自定义模版的起点。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "invoice_default_html": "<div>\r\n <h2>BILL FROM:</h2>\r\n {% if company_name %}\r\n <div>{{ company_name }}</div>\r\n {% endif %}\r\n\r\n {% if company_address %}\r\n <div>{{ company_address }}</div>\r\n {% endif %}\r\n\r\n {% if company_city_state_zip %}\r\n <div>{{ company_city_state_zip }}</div>\r\n {% endif %}\r\n\r\n {% if company_country_name %}\r\n <div>{{ company_country_name }}</div>\r\n {% endif %}\r\n\r\n {% if company_email %}\r\n <div>{{ company_email }}</div>\r\n {% endif %}\r\n\r\n <br><br>\r\n <div style=\"margin-bottom:50px;border-bottom:1px solid #D2D5D9\"></div>\r\n <br>\r\n\r\n <h2>BILL TO:</h2>\r\n <div style=\"display: flex;width: 100%;\">\r\n <div style=\"width: 65%;\">\r\n <div>{{ order.shippingAddress.first_name }} {{ order.shippingAddress.last_name }}</div>\r\n <div>{{ order.shippingAddress.address_1 }} {{ order.shippingAddress.address_2 }}</div>\r\n <div>{{ order.shippingAddress.city }},{{ order.shippingAddress.province_name }},{{ order.shippingAddress.zip }}</div>\r\n <div>{{ order.shippingAddress.country_name }}</div>\r\n <div>{{ order.customer_email }}</div>\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>INVOICE: <span>{{ order.order_number }}</span></div>\r\n <div>INVOICE DATE:<span>{{ order.recalled_at }}</span></div>\r\n <div class=\"highlight\">AMOUNT DUE: <span>{{ order.symbol }}{{ order.curr_grand_total }}</span></div>\r\n </div>\r\n </div>\r\n\r\n <table style=\"width: 100%;margin-top:110px;\">\r\n <thead>\r\n <tr>\r\n <th style=\"width: 35%;\">Item</th>\r\n <th style=\"width: 25%;\">Description</th>\r\n <th>Quantity</th>\r\n <th>Unit Cost</th>\r\n <th>Line Total</th>\r\n </tr>\r\n </thead>\r\n <tbody>\r\n {% for line in order.items %}\r\n <tr>\r\n <td>{{ line.product_title }}</td>\r\n <td>{{ line.variant_title }}</td>\r\n <td>{{ line.qty }}</td>\r\n <td>{{ order.symbol }}{{ line.curr_price }}</td>\r\n <td>{{ order.symbol }}{{ line.curr_row_price }}</td>\r\n </tr>\r\n {% endfor %}\r\n\r\n </tbody>\r\n </table>\r\n\r\n <br><br>\r\n\r\n <div id=\"table-bottom-total\" style=\"display: flex;width: 100%; min-height: 200px;\">\r\n <div style=\"width: 65%;padding-right: 30px;\" class=\"order-note\">\r\n {% if order_note %}\r\n <h2>NOTES / MEMO:</h2>\r\n {{ order_note }}\r\n {% endif %}\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>SUBTOTAL: <span>{{ order.symbol }}{{ order.curr_subtotal }}</span></div>\r\n <div>SHIPPING COST: <span>{{ order.symbol }}{{ order.curr_shipping_total }}</span></div>\r\n\r\n {% if order.curr_tax %}\r\n <div>TAX: <span>{{ order.symbol }}{{ order.curr_tax }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_insurance %}\r\n <div>INSURANCE FEE: <span>{{ order.symbol }}{{ order.curr_insurance }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_tips %}\r\n <div>ORDER TIPS: <span>{{ order.symbol }}{{ order.curr_tips }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_subtotal_with_discount %}\r\n <div>DISCOUNT: <span>- {{ order.symbol }}{{ order.curr_subtotal_with_discount }}</span></div>\r\n {% endif %}\r\n\r\n <div class=\"highlight\">TOTAL: <span>{{ order.symbol }}{{ order.curr_grand_total }}</span></div>\r\n </div>\r\n\r\n </div>\r\n</div>\r\n"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.invoice_default_html` | string | 系统默认发票 html 模版内容（html + liquid 语法） |
| `message` | string | 提示信息 |

## 注意

1. 默认模版为英文。如需日语、法语等其他语言，需要自己修改模版内容的文字。
2. 模版中的 liquid 变量说明可参考 [订单发票invoice-获取发票html模版](./get-html-theme.md) 中的"模版变量说明"（`company_city_state_zip` 为城市、省、邮编组合字段，`company_country_name` 为国家全称，均由插件配置自动生成）。
3. 如需使用默认模版，可将本接口返回的 `invoice_default_html` 内容通过 [订单发票invoice-保存发票html模版](./save-html-theme.md) 接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderinvoice/get-default-invoice-html' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

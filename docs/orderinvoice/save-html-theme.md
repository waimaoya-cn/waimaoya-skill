# 订单发票invoice-保存发票html模版

> 路径：`POST /api/skill/addons-orderinvoice/set-invoice-html-theme`
> 保存发票 html 模版内容（html + liquid 语法）。发票 pdf 文件即通过该模版渲染生成。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `invoice_html` | string | 是 | 发票 html 模版内容（html + liquid 语法），这个是生成 pdf 的 html 模版 |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：建议先调用 [订单发票invoice-获取发票html模版](./get-html-theme.md) 获取当前模版内容，修改后再提交，避免覆盖丢失。
2. 模版默认语言是英文；如需日语、法语等其他语言，需要自己修改模版内容的文字。
3. 修改模版内容后需**先保存**，再点击"效果预览"查看效果；预览效果可使用 [订单发票invoice-生成发票html模版](./generate-html-theme.md) 接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-orderinvoice/set-invoice-html-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "invoice_html": "<div>\r\n <h2>BILL FROM:</h2>\r\n {% if company_name %}\r\n <div>{{ company_name }}</div>\r\n {% endif %}\r\n\r\n {% if company_address %}\r\n <div>{{ company_address }}</div>\r\n {% endif %}\r\n\r\n {% if company_city_state_zip %}\r\n <div>{{ company_city_state_zip }}</div>\r\n {% endif %}\r\n\r\n {% if company_country_name %}\r\n <div>{{ company_country_name }}</div>\r\n {% endif %}\r\n\r\n {% if company_email %}\r\n <div>{{ company_email }}</div>\r\n {% endif %}\r\n\r\n <br><br>\r\n <div style=\"margin-bottom:50px;border-bottom:1px solid #D2D5D9\"></div>\r\n <br>\r\n\r\n <h2>BILL TO:</h2>\r\n <div style=\"display: flex;width: 100%;\">\r\n <div style=\"width: 65%;\">\r\n <div>{{ order.shippingAddress.first_name }} {{ order.shippingAddress.last_name }}</div>\r\n <div>{{ order.shippingAddress.address_1 }} {{ order.shippingAddress.address_2 }}</div>\r\n <div>{{ order.shippingAddress.city }},{{ order.shippingAddress.province_name }},{{ order.shippingAddress.zip }}</div>\r\n <div>{{ order.shippingAddress.country_name }}</div>\r\n <div>{{ order.customer_email }}</div>\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>INVOICE: <span>{{ order.order_number }}</span></div>\r\n <div>INVOICE DATE:<span>{{ order.recalled_at }}</span></div>\r\n <div class=\"highlight\">AMOUNT DUE: <span>{{ order.symbol }}{{ order.curr_grand_total }}</span></div>\r\n </div>\r\n </div>\r\n\r\n <table style=\"width: 100%;margin-top:110px;\">\r\n <thead>\r\n <tr>\r\n <th style=\"width: 35%;\">Item</th>\r\n <th style=\"width: 25%;\">Description</th>\r\n <th>Quantity</th>\r\n <th>Unit Cost</th>\r\n <th>Line Total</th>\r\n </tr>\r\n </thead>\r\n <tbody>\r\n {% for line in order.items %}\r\n <tr>\r\n <td>{{ line.product_title }}</td>\r\n <td>{{ line.variant_title }}</td>\r\n <td>{{ line.qty }}</td>\r\n <td>{{ order.symbol }}{{ line.curr_price }}</td>\r\n <td>{{ order.symbol }}{{ line.curr_row_price }}</td>\r\n </tr>\r\n {% endfor %}\r\n\r\n </tbody>\r\n </table>\r\n\r\n <br><br>\r\n\r\n <div id=\"table-bottom-total\" style=\"display: flex;width: 100%; min-height: 200px;\">\r\n <div style=\"width: 65%;padding-right: 30px;\" class=\"order-note\">\r\n {% if order_note %}\r\n <h2>NOTES / MEMO:</h2>\r\n {{ order_note }}\r\n {% endif %}\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>SUBTOTAL: <span>{{ order.symbol }}{{ order.curr_subtotal }}</span></div>\r\n <div>SHIPPING COST: <span>{{ order.symbol }}{{ order.curr_shipping_total }}</span></div>\r\n\r\n {% if order.curr_tax %}\r\n <div>TAX: <span>{{ order.symbol }}{{ order.curr_tax }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_insurance %}\r\n <div>INSURANCE FEE: <span>{{ order.symbol }}{{ order.curr_insurance }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_tips %}\r\n <div>ORDER TIPS: <span>{{ order.symbol }}{{ order.curr_tips }}</span></div>\r\n {% endif %}\r\n\r\n {% if order.curr_subtotal_with_discount %}\r\n <div>DISCOUNT: <span>- {{ order.symbol }}{{ order.curr_subtotal_with_discount }}</span></div>\r\n {% endif %}\r\n\r\n <div class=\"highlight\">TOTAL: <span>{{ order.symbol }}{{ order.curr_grand_total }}</span></div>\r\n </div>\r\n\r\n </div>\r\n</div>"
}'
```

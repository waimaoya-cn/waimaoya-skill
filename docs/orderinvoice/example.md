# 订单发票invoice-发票html模版示例

> 路径：`GET /api/skill/addons-orderinvoice/get-example-order-invoice-html`
> 获取发票 html 模版的示例（使用系统示例订单数据渲染后的 html，以及示例订单信息），用于查看发票模版的效果样例。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "invoice_default_html": "<div>\r\n <h2>BILL FROM:</h2>\r\n \r\n <div> Global Commerce Ltd.</div>\r\n \r\n\r\n \r\n <div>123 Future Avenue, Business District</div>\r\n \r\n\r\n \r\n <div>New York, New York, 10001</div>\r\n \r\n\r\n \r\n <div>United States</div>\r\n \r\n\r\n \r\n <div>customer@example.com</div>\r\n \r\n\r\n <br><br>\r\n <div style=\"margin-bottom:50px;border-bottom:1px solid #D2D5D9\"></div>\r\n <br>\r\n\r\n <h2>BILL TO:</h2>\r\n <div style=\"display: flex;width: 100%;\">\r\n <div style=\"width: 65%;\">\r\n <div>Terry water</div>\r\n <div>xiang gang zhong lu 121 </div>\r\n <div>qingdao,Shandong,266356</div>\r\n <div>China</div>\r\n <div>customer@example.com</div>\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>INVOICE: <span>D226585587960027</span></div>\r\n <div>INVOICE DATE:<span>2025-02-26 16:30:09</span></div>\r\n <div class=\"highlight\">AMOUNT DUE: <span>$149.50</span></div>\r\n </div>\r\n </div>\r\n\r\n <table style=\"width: 100%;margin-top:110px;\">\r\n <thead>\r\n <tr>\r\n <th style=\"width: 35%;\">Item</th>\r\n <th style=\"width: 25%;\">Description</th>\r\n <th>Quantity</th>\r\n <th>Unit Cost</th>\r\n <th>Line Total</th>\r\n </tr>\r\n </thead>\r\n <tbody>\r\n \r\n <tr>\r\n <td>Denim Jacket</td>\r\n <td>Blue / M</td>\r\n <td>1</td>\r\n <td>$115.00</td>\r\n <td>$115.00</td>\r\n </tr>\r\n \r\n\r\n </tbody>\r\n </table>\r\n\r\n <br><br>\r\n\r\n <div id=\"table-bottom-total\" style=\"display: flex;width: 100%; min-height: 200px;\">\r\n <div style=\"width: 65%;padding-right: 30px;\" class=\"order-note\">\r\n \r\n <h2>NOTES / MEMO:</h2>\r\n my NOTES / MEMO\r\n \r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>SUBTOTAL: <span>$115.00</span></div>\r\n <div>SHIPPING COST: <span>$0.00</span></div>\r\n\r\n \r\n <div>TAX: <span>$0.00</span></div>\r\n \r\n\r\n \r\n <div>INSURANCE FEE: <span>$11.50</span></div>\r\n \r\n\r\n \r\n <div>ORDER TIPS: <span>$23.00</span></div>\r\n \r\n\r\n \r\n <div>DISCOUNT: <span>- $0.00</span></div>\r\n \r\n\r\n <div class=\"highlight\">TOTAL: <span>$149.50</span></div>\r\n </div>\r\n\r\n </div>\r\n</div>\r\n",
    "orderInfo": {
      "to": "customer@example.com",
      "order": {
        "view_url": "https://www.domain.com/customer_order/D226585587960027?contact=customer@example.com",
        "symbol": "$",
        "recalled_at": "2025-02-26 16:30:09",
        "order_number": "D226585587960027",
        "customer_email": "customer@example.com",
        "shippingAddress": {
          "first_name": "Terry",
          "last_name": "water",
          "address_1": "xiang gang zhong lu 121",
          "address_2": "",
          "city": "qingdao",
          "zip": "266356",
          "province_name": "Shandong",
          "country_name": "China"
        },
        "items": [
          {
            "id": 4551,
            "shop_id": 15,
            "order_id": 3984,
            "product_id": 144,
            "variant_id": 659,
            "spu": "denim",
            "sku": "aadenim-Blue-M-1004527bb",
            "variant_title": "Blue / M",
            "product_title": "Denim Jacket",
            "image": "",
            "gram": "0.00",
            "base_price": "115.00",
            "curr_price": "115.00",
            "base_row_tax": "0.00",
            "curr_row_tax": "0.00",
            "addition_attr_base_price": "0.00",
            "addition_attr_curr_price": "0.00",
            "addition_attr": "",
            "glasses_custom_base_price": "0.00",
            "glasses_custom_curr_price": "0.00",
            "glasses_customized": null,
            "qty": 1,
            "curr_row_price": "115.00",
            "row_gram": "0.00",
            "base_row_price": "115.00",
            "is_reviewed": 2,
            "over_sold_count": 1,
            "created_at": 1740558558,
            "updated_at": 1740558580,
            "product_source_id": "",
            "variant_source_id": "",
            "source_type": 0
          }
        ],
        "shipping_method_name": "UPS",
        "currency_code": "USD",
        "curr_subtotal": "115.00",
        "curr_shipping_total": "0.00",
        "curr_subtotal_with_discount": "0.00",
        "curr_grand_total": "149.50",
        "curr_tax": "0.00",
        "curr_insurance": "11.50",
        "curr_tips": "23.00"
      }
    }
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.invoice_default_html` | string | **示例发票 html 内容**（使用系统示例订单数据渲染）。注意：字段名与默认模版接口相同，但此处是渲染结果，不是默认模版 |
| `data.orderInfo` | object | 示例订单信息 |
| `data.orderInfo.to` | string | 收件邮箱（顾客邮箱） |
| `data.orderInfo.order` | object | 订单完整数据（含收货地址、商品明细、金额明细等） |
| `data.orderInfo.order.order_number` | string | 订单编号 |
| `data.orderInfo.order.recalled_at` | string | 成功下单时间（召回成功时间），即订单字段 `recall_status` 更改为 `3` 时的时间 |
| `data.orderInfo.order.symbol` | string | 货币符号 |
| `data.orderInfo.order.customer_email` | string | 顾客邮箱 |
| `data.orderInfo.order.view_url` | string | 订单查看链接 |
| `data.orderInfo.order.currency_code` | string | 货币代码 |
| `data.orderInfo.order.shipping_method_name` | string | 物流方式名称 |
| `data.orderInfo.order.shippingAddress` | object | 收货地址：first_name、last_name、address_1、address_2、city、zip、province_name、country_name |
| `data.orderInfo.order.items` | array | 订单商品明细，每项含 product_title、variant_title、qty、curr_price、curr_row_price、sku、image 等 |
| `data.orderInfo.order.curr_subtotal` | number | 商品小计 |
| `data.orderInfo.order.curr_shipping_total` | number | 运费 |
| `data.orderInfo.order.curr_subtotal_with_discount` | number | 折扣金额 |
| `data.orderInfo.order.curr_grand_total` | number | 订单总额 |
| `data.orderInfo.order.curr_tax` | number | 税费 |
| `data.orderInfo.order.curr_insurance` | number | 保险费用 |
| `data.orderInfo.order.curr_tips` | number | 小费 |
| `message` | string | 提示信息 |

## 注意

1. 本接口返回的是**系统示例数据**（示例订单数据；BILL FROM 商家信息取自当前插件配置），用于查看发票模版的效果样例，不是真实订单数据。
2. 模版中的 liquid 变量说明可参考 [订单发票invoice-获取发票html模版](./get-html-theme.md) 中的"模版变量说明"。
3. 如需查看**真实订单**的发票效果，使用 [订单发票invoice-生成发票html模版](./generate-html-theme.md) 接口，传入真实订单编号。
4. 返回的 `invoice_default_html` 字段名与默认模版接口相同，但此处是**示例渲染结果**，两者语义不同，请勿混淆。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderinvoice/get-example-order-invoice-html' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# 限时促销-得到商品列表

> 路径：`POST /api/skill/addons-seckill/get-product-list`
> 根据商品 ID 数组获取商品信息列表（含变体数据），用于前台渲染商品列表表格。

**使用场景**：
1. **指定商品**（product_type=3）：选择商品后，前端将选择的商品 id 和当前编辑页面的商品列表中的商品 id 进行汇总提交，后端进行验证，然后返回商品信息列表，前台拿到后，进行内容的重新渲染。拿到的数据和用户已经有的数据，需要汇总处理一下（已经填写的数据，不要被覆盖掉）。
2. **指定专辑**（product_type=2）：通过 [限时促销-得到专辑下的商品列表](./get-selected-collection-product-ids.md) 得到商品 ids 数组后，再调用该接口获取商品数据。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_ids` | array | 是 | 商品 ID 数组 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "product_list": [
      {
        "id": 7142,
        "shop_id": 15,
        "title": "单规格-无images-1785254749700",
        "type": 1,
        "status": 1,
        "qty": 22,
        "handle": "56464-xy44t2zc",
        "shortVariants": [
          {
            "id": 50398,
            "title": "",
            "weight": "0.50",
            "weight_unit": "kg",
            "sku": "1010838-v2",
            "qty": 22,
            "image_id": 0,
            "product_id": 7142,
            "price": "22.00",
            "compare_at_price": "30.00",
            "image": null
          }
        ],
        "image": {
          "id": 41472,
          "product_id": 7142,
          "src": "https://sc04.alicdn.com/kf/Hcb2e4aaaf0854f88b3fab71430154907U.jpg",
          "width": 0,
          "height": 0,
          "ratio": "0.00",
          "alt": "",
          "position": 1
        }
      },
      {
        "id": 7141,
        "shop_id": 15,
        "title": "多规格-新主图-1785255555549",
        "type": 2,
        "status": 1,
        "qty": 20997,
        "handle": "2026-new-style-halloween-cosplay-justice-league-wonder-woman-style-polyester-dress-costume-greek-goddess-role-play-outfit-16hnvd6m",
        "shortVariants": [
          {
            "id": 50392,
            "title": "Brown / S",
            "sku": "191288010191288664",
            "qty": 9999,
            "image_id": 41466,
            "product_id": 7141,
            "price": "13.75",
            "compare_at_price": "0.00",
            "image": {
              "id": 41466,
              "src": "https://sc04.alicdn.com/kf/H7dd045a9a56e4ec9ad0cfa2137b7aa0e5.jpg"
            }
          },
          {
            "id": 50399,
            "title": "red / S",
            "sku": "RED-S-1785254977279",
            "qty": 999,
            "image_id": 41468,
            "product_id": 7141,
            "price": "12.00",
            "compare_at_price": "15.00",
            "image": {
              "id": 41468,
              "src": "https://sc04.alicdn.com/kf/H8e2257c0fcf34dec8240ba8e647e710bP.jpg"
            }
          }
        ],
        "image": {
          "id": 41473,
          "product_id": 7141,
          "src": "/product/15/image/2026/07/29/f739bb0e11910145322683a13dc5ad9a.webp",
          "width": 0,
          "height": 0,
          "ratio": "0.00",
          "alt": "",
          "position": 1
        }
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 查询结果 |
| `data.product_list` | array | 商品信息列表 |
| `data.product_list[].id` | int | 商品 ID |
| `data.product_list[].shop_id` | int | 店铺 ID |
| `data.product_list[].title` | string | 商品标题 |
| `data.product_list[].type` | int | 商品类型：1单规格，2多规格 |
| `data.product_list[].status` | int | 商品状态 |
| `data.product_list[].qty` | int | 商品库存 |
| `data.product_list[].handle` | string | 商品 handle（URL 标识） |
| `data.product_list[].shortVariants` | array | 变体简要信息数组 |
| `data.product_list[].shortVariants[].id` | int | 变体 ID |
| `data.product_list[].shortVariants[].title` | string | 变体标题（规格组合，如 "Brown / S"） |
| `data.product_list[].shortVariants[].sku` | string | 变体 SKU |
| `data.product_list[].shortVariants[].qty` | int | 变体库存 |
| `data.product_list[].shortVariants[].product_id` | int | 商品 ID |
| `data.product_list[].shortVariants[].price` | string | 变体价格 |
| `data.product_list[].shortVariants[].compare_at_price` | string | 变体划线价格 |
| `data.product_list[].shortVariants[].image` | object | 变体图片（可能为 null） |
| `data.product_list[].image` | object | 商品图片（id/src/width/height/ratio/alt/position） |
| `message` | string | 提示信息 |

## 注意

1. 该接口只是通过商品 id 数组得到商品的数据信息，**并没有做其他的数据核对**。
2. **注意**：api 返回的商品列表，如果商品没有划线价格（compare_at_price），那么将这个行直接丢弃（没有划线价的商品，无法做限时促销）。
3. 拿到的数据需要和用户已经填写的数据汇总处理（已经填写的数据，不要被覆盖掉）。
4. 商品列表最大显示 200 个商品，请求的 api 会进行处理，超出则不显示。
5. 系统的商品列表数据也可以通过 [商品-列表](../products/api/product-list.md) 获取。
6. `product_ids` 为空数组或非数组时，接口返回空响应体（无 JSON 内容），请避免传入空数组。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-seckill/get-product-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "product_ids": [7142, 7141, 7140]
}'
```

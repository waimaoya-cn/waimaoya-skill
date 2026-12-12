# 店铺-商品变体-销售统计

> 路径：`GET /api/skill/data/get-product-variant-ranking-data`
> 此接口用于获取商品变体（规格）维度的销售排行数据。仅 B2C 店铺支持，B2B 店铺不支持。与商品排行不同，此接口按变体维度统计。默认按销量降序排列，支持排序和分页。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `begin_date` | string | 是 | 统计时间区间 - 开始时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `end_date` | string | 是 | 统计时间区间 - 结束时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `sort` | string | 否 | 排序字段。`product_sale_count` = 按销量排序，`product_sale_amount` = 按销售金额排序。默认按 `product_sale_count` 降序 |
| `direction` | string | 否 | 排序方向。`asc` = 升序，`desc` = 降序。默认 `desc` |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页条数，默认 `20` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "product_id": 7043,
                "variant_id": 48958,
                "product_sale_count": "3",
                "product_sale_amount": "237.00"
            },
            {
                "product_id": 7045,
                "variant_id": 48960,
                "product_sale_count": "2",
                "product_sale_amount": "558.00"
            }
        ],
        "total": 7,
        "pageSize": 2,
        "totalPage": 4
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 变体排行列表 |
| `data.total` | int | 变体总数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |
| `product_id` | int | 商品 ID |
| `variant_id` | int | 变体 ID |
| `product_sale_count` | string | 该变体的销售个数 |
| `product_sale_amount` | string | 该变体的销售金额 |
| `product_info` | object | 变体基本信息。变体信息不可用时该字段为空字符串或缺失（见下方字段说明） |
| `id` | int | 变体 ID |
| `product_id` | int | 商品 ID |
| `title` | string | 变体标题（含商品名和规格名） |
| `image_id` | int | 变体图片 ID |
| `status` | int | 商品状态。`1` = 上架，`2` = 下架 |
| `is_deleted` | int | 是否软删除。`1` = 是，`2` = 否 |
| `image` | object | 变体图片信息 |
| `id` | int | 图片 ID |
| `src` | string | 图片路径。可能是完整 URL 或相对路径，相对路径时完整 URL = `attachment_url + src`（`attachment_url` 从 [得到网站基础URL](../shop-info/site_base_url.md) 获取） |

## 注意
1. 与 [店铺-商品-销售统计](./product-sales.md) 不同，此接口按变体维度统计，一个商品的多个变体会分别列出
2. 默认按 `product_sale_count`（销量）降序排列
3. `sort` 可为 `product_sale_count` 或 `product_sale_amount`
4. `direction` 为 `asc` 或 `desc`
5. `begin_date` 和 `end_date` 格式为 `YYYY-MM-DD HH:mm:ss`
6. `begin_date`、`end_date` 必须同时提交；两者均缺省时起止时间相同，返回错误码 `102901001`（begin and end date error）
7. 本接口仅 B2C 店铺支持，B2B 店铺调用时返回错误码 `100404012`（shop type error）

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/data/get-product-variant-ranking-data?begin_date=2026-05-05 07:54:31&end_date=2026-06-04 07:54:31&pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 仅 B2C 店铺可用。B2B 店铺不支持。
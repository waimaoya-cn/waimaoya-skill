# 店铺-订单统计-图表数据

> 路径：`GET /api/skill/data/get-order-data`
> 此接口用于获取订单数据统计，仅 B2C 店铺支持。包括订单数量、订单金额、退款、客单价等维度的统计数据。支持按日/月/年维度查看。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `quantum` | string | 是 | 统计维度。`day` = 按日，`month` = 按月，`year` = 按年 |
| `begin_date` | string | 是 | 统计时间区间 - 开始时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `end_date` | string | 是 | 统计时间区间 - 结束时间，格式 `YYYY-MM-DD HH:mm:ss` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "total_count": {
            "recalled_order_day_count": "0",
            "recalled_order_day_amount": "0.00",
            "ordered_customer_day_count": "0",
            "order_day_refund_amount": "0.00",
            "customer_day_order_unit_price": "0"
        },
        "echart_data": {
            "2026-05": {
                "recalled_order_day_count": "0",
                "recalled_order_day_amount": "0.00",
                "ordered_customer_day_count": "0",
                "order_day_refund_amount": "0.00",
                "customer_day_order_unit_price": "0"
            },
            "2026-06": {
                "recalled_order_day_count": "0",
                "recalled_order_day_amount": "0.00",
                "ordered_customer_day_count": "0",
                "order_day_refund_amount": "0.00",
                "customer_day_order_unit_price": "0"
            }
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.total_count` | object | 时间区间内的汇总统计数据 |
| `data.echart_data` | object | 按维度分组的统计数据。key 的格式取决于 `quantum`：`day` 时为 `YYYY-MM-DD`，`month` 时为 `YYYY-MM`，`year` 时为 `YYYY` |
| `recalled_order_day_count` | string | 已召回订单总数（笔） |
| `recalled_order_day_amount` | string | 已召回订单总金额 |
| `ordered_customer_day_count` | string | 下单用户数（人） |
| `order_day_refund_amount` | string | 退款总金额 |
| `customer_day_order_unit_price` | string | 客单价（= 已召回订单总金额 ÷ 下单用户数） |

## 注意
1. `quantum` 决定 `echart_data` 中分组的粒度：`day` 按日、`month` 按月、`year` 按年
2. `total_count` 是时间区间的汇总值，`echart_data` 是按维度的分段值，可用于图表展示
3. 订单统计仅针对已召回订单（已完成支付的订单）
4. `begin_date` 和 `end_date` 格式为 `YYYY-MM-DD HH:mm:ss`
5. `quantum` 为必填参数，仅支持 `day`、`month`、`year`，其他值返回错误码 `102901002`（粒度单位不正确）
6. `begin_date`、`end_date` 必须同时提交；缺省时接口返回 `1970-01-01` 的无效统计数据
7. 本接口仅 B2C 店铺支持，B2B 店铺调用时返回错误码 `100404012`（shop type error）

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/data/get-order-data?quantum=month&begin_date=2026-05-05 07:54:31&end_date=2026-06-04 07:54:31' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 仅 B2C 店铺可用。B2B 店铺无订单统计。
2. ⚠️ 错误码 `102901002`（粒度单位不正确）：`quantum` 仅支持 `day`/`month`/`year`，其他值报错。
## 统计口径建议（支付状态）

订单数据统计（无论走统计接口还是订单列表聚合）建议默认包含「订单支付状态（payment_status）」分组，取值：

| 值 | 含义 |
|:--:|------|
| `1` | 初始状态 |
| `2` | 待支付 |
| `21` | 等待支付审核 |
| `3` | 已支付 |
| `4` | 已部分退款 |
| `5` | 已全部退款 |

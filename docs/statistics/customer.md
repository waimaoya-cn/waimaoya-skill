# 店铺-顾客统计-图表数据

> 路径：`GET /api/skill/data/get-customer-data`
> 此接口用于获取顾客数据统计，包括新增用户、注册、订阅、下单等维度的统计数据。支持按日/月/年维度查看。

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
            "customer_day_count": "0",
            "customer_day_register_count": "0.00",
            "customer_day_subscribe_count": "0",
            "customer_day_order_create_count": "0.00",
            "ordered_customer_day_count": "0"
        },
        "echart_data": {
            "2026-05": {
                "customer_day_count": "0",
                "customer_day_register_count": "0.00",
                "customer_day_subscribe_count": "0",
                "customer_day_order_create_count": "0.00",
                "ordered_customer_day_count": "0"
            },
            "2026-06": {
                "customer_day_count": "0",
                "customer_day_register_count": "0.00",
                "customer_day_subscribe_count": "0",
                "customer_day_order_create_count": "0.00",
                "ordered_customer_day_count": "0"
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
| `customer_day_count` | string | 新增用户总数 |
| `customer_day_register_count` | string | 新增注册用户数 |
| `customer_day_subscribe_count` | string | 新增订阅用户数 |
| `customer_day_order_create_count` | string | 新增订单创建用户数 |
| `ordered_customer_day_count` | string | 下单用户数（人数） |

## 注意
1. `quantum` 决定 `echart_data` 中分组的粒度：`day` 按日、`month` 按月、`year` 按年
2. `total_count` 是时间区间的汇总值，`echart_data` 是按维度的分段值，可用于图表展示
3. `begin_date` 和 `end_date` 格式为 `YYYY-MM-DD HH:mm:ss`
4. `quantum` 为必填参数，仅支持 `day`、`month`、`year`，其他值返回错误码 `102901002`（粒度单位不正确）
5. `begin_date`、`end_date` 必须同时提交；缺省时接口返回 `1970-01-01` 的无效统计数据

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/data/get-customer-data?quantum=month&begin_date=2026-05-05 07:54:31&end_date=2026-06-04 07:54:31' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. ⚠️ 错误码 `102901002`（粒度单位不正确）：`quantum` 仅支持 `day`/`month`/`year`，其他值报错。
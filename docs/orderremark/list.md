# 订单结账备注-列表

> 路径：`GET /api/skill/addons-orderremark/list`
> 分页获取订单结账备注方案列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 13,
        "shop_id": 15,
        "name": "日期选择器",
        "type": 2,
        "status": 2,
        "is_required": 1,
        "title": {
          "name": "标题",
          "lang_params": {
            "cn": "婚庆"
          }
        },
        "description": {
          "name": "",
          "lang_params": []
        },
        "input_label": {
          "name": "Wedding date",
          "lang_params": {
            "cn": "婚期（cn）"
          }
        },
        "is_all_country": 1,
        "country_codes": [
          "CN"
        ],
        "position": 4,
        "created_at": "2024-10-13 10:54:19",
        "updated_at": "2026-01-27 11:43:01",
        "config": {
          "start_time": 1731600000000,
          "end_time": 1732896000000,
          "type_3_start_time": "3",
          "type_3_end_time": "5"
        }
      },
      {
        "id": 9,
        "shop_id": 15,
        "name": "只有中国",
        "type": 1,
        "status": 2,
        "is_required": 1,
        "title": {
          "name": "标题-权重3",
          "lang_params": []
        },
        "description": {
          "name": "5555",
          "lang_params": []
        },
        "input_label": {
          "name": "Label 名称-权重3",
          "lang_params": []
        },
        "is_all_country": 1,
        "country_codes": [
          "CN"
        ],
        "position": 3,
        "created_at": "2023-11-29 06:10:40",
        "updated_at": "2025-11-01 08:52:57",
        "config": []
      }
    ],
    "total": 5,
    "pageSize": 2,
    "totalPage": 3
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 备注方案数组 |
| `data.list[].id` | int | 备注方案 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].name` | string | 方案名称 |
| `data.list[].type` | int | 备注类型：1文本输入框，2固定日期范围，3日期范围 |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].is_required` | int | 是否必填：1是，2否 |
| `data.list[].title` | object | 标题，多语言字段 |
| `data.list[].description` | object | 描述，多语言字段 |
| `data.list[].input_label` | object | Label 名称，多语言字段 |
| `data.list[].is_all_country` | int | 支持的国家：1所有国家，2指定国家 |
| `data.list[].country_codes` | array | 指定的国家代码数组 |
| `data.list[].position` | int | 权重 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].config` | object | 日期配置（type=2/3 时有值，含 start_time/end_time/type_3_start_time/type_3_end_time） |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `pageNum`、`pageSize` 为选填参数：不传时系统默认 `pageNum=1`、`pageSize=20`。
2. `config` 字段为日期配置：type=2（固定日期范围）时使用 `start_time`/`end_time`（毫秒级 Unix 时间戳）；type=3（日期范围）时使用 `type_3_start_time`/`type_3_end_time`（相对天数）。
3. 备注方案详情通过 [订单结账备注-详情](./info.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderremark/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

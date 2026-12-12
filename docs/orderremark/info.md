# 订单结账备注-详情

> 路径：`GET /api/skill/addons-orderremark/info`
> 根据备注方案 ID 获取单个订单结账备注方案的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 备注方案 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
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
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 备注方案详情 |
| `data.id` | int | 备注方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.name` | string | 方案名称 |
| `data.type` | int | 备注类型：1文本输入框，2固定日期范围，3日期范围 |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.is_required` | int | 是否必填：1是，2否 |
| `data.title` | object | 标题，多语言字段 |
| `data.description` | object | 描述，多语言字段 |
| `data.input_label` | object | Label 名称，多语言字段 |
| `data.is_all_country` | int | 支持的国家：1所有国家，2指定国家 |
| `data.country_codes` | array | 指定的国家代码数组 |
| `data.position` | int | 权重 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.config` | object | 日期配置（type=2/3 时有值，含 start_time/end_time/type_3_start_time/type_3_end_time） |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的备注方案 ID，可通过 [订单结账备注-列表](./list.md) 获取。
2. 详情接口返回的数据结构可作为 [订单结账备注-保存](./save.md) 请求体的参考。
3. 查询不存在的 `id` 时，接口返回 `code=200` 且 `data=null`（不视为错误）。
4. 更新方案时，建议先调用本接口获取方案完整数据，在返回数据基础上修改需要变更的字段，再调用 [订单结账备注-保存](./save.md) 提交，避免直接携带部分字段更新导致未传字段被重置。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderremark/info?id=9' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

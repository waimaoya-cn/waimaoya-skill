# 满减活动-类型

> 路径：`GET /api/skill/addons-rebate/rebate-types`
> 获取 WaiMaoYa 满减活动支持的全部类型，返回类型名称和类型编码，供创建/更新满减活动时 `rebate_type` 字段使用。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "text": "满额减元",
      "code": 1
    },
    {
      "text": "满M件N折(满件打折)",
      "code": 2
    },
    {
      "text": "第M件N折(满件打折)",
      "code": 3
    },
    {
      "text": "满件减元",
      "code": 4
    },
    {
      "text": "满额打折",
      "code": 5
    }
  ],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 满减活动类型数组 |
| `data[].text` | string | 满减活动类型名称 |
| `data[].code` | int | 满减活动类型编码，创建/更新时 `rebate_type` 字段使用该值 |
| `message` | string | 提示信息 |

## 附加表格（枚举/配置）

| code | text | 说明 |
|------|------|------|
| 1 | 满额减元 | 当订单金额达到一定数额时，可以减免固定金额 |
| 2 | 满M件N折（满件打折） | 购买指定件数的商品时，可以享受一定折扣 |
| 3 | 第M件N折（满件打折） | 购买指定件数的商品时，可以享受一定折扣 |
| 4 | 满件减元 | 购买一定数量的商品时，可以享受固定金额的优惠 |
| 5 | 满额打折 | 当订单金额达到一定数额时，可以享受整体打折优惠 |

## 注意
1. 返回的 `code` 用于 [满减活动-创建](./create.md) 和 [满减活动-更新](./update.md) 的 `rebate_type` 字段。
2. 满减活动类型为固定 5 种，该接口可用于动态获取类型列表，避免硬编码。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-rebate/rebate-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

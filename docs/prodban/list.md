# 商品禁售-列表

> 路径：`GET /api/skill/addons-prodban/list`
> 分页获取禁售方案列表，支持按标题和创建时间筛选。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，缺省为 1 |
| `pageSize` | int | 否 | 每页条数，缺省为 20 |
| `title` | string | 否 | 方案标题，模糊搜索 |
| `created_at_begin` | string | 否 | 创建时间起始，格式：YYYY-MM-DD HH:MM:SS。需与 created_at_end 同时传入才生效，仅传其一不进行时间过滤 |
| `created_at_end` | string | 否 | 创建时间结束，格式：YYYY-MM-DD HH:MM:SS。需与 created_at_begin 同时传入才生效，仅传其一不进行时间过滤 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 15,
        "shop_id": 15,
        "title": "货运方式禁用",
        "status": 1,
        "payment_method": [
          "new_paypal"
        ],
        "country": [
          {
            "country": "AL",
            "province": []
          }
        ],
        "shipping_method": [
          53
        ],
        "created_at": "2026-07-02 13:34:28",
        "updated_at": "2026-08-07 18:19:19"
      }
    ],
    "total": 1,
    "pageSize": 50,
    "totalPage": 1
  },
  "message": "success"
}
```

> 说明：示例中 `title=%E8%B4%A7%E8%BF%90%E6%96%B9` 为「货运方式」的 URL 编码，即按标题「货运方式」模糊搜索。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | object | 返回数据 |
| `data.list` | array | 禁售方案列表 |
| `data.total` | int | 符合条件的方案总数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |

### list 元素字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 方案 ID |
| `shop_id` | int | 店铺 ID |
| `title` | string | 方案标题 |
| `status` | int | 方案状态：1 = 开启，2 = 关闭 |
| `payment_method` | array | 禁售的支付方式代码数组，如 `["new_paypal"]`，取值见[系统支付-已激活列表](../payment/active-list.md) |
| `country` | array | 禁售的国家和省数组，元素结构见下表 |
| `shipping_method` | array | 禁售的货运方式 ID 数组，如 `[53]`，取值见[系统物流-列表](../shipping/shipping-list.md) |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

### country 元素字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `country` | string | 国家代码（如 AL），取值见[得到国家和省列表](../shop-info/country_list.md) |
| `province` | array | 省/州代码数组；为空数组表示禁止整个国家，填写了则仅禁止这些省/州 |

## 注意

- 列表接口只返回方案的禁售配置（支付方式、国家/省、货运方式），不包含方案关联的商品；查询商品请调用「商品列表」接口
- 返回数据中的字段与「详细」接口一致，也可直接复用
- pageNum、pageSize 均为选填：缺省 pageNum = 1、pageSize = 20
- created_at_begin 与 created_at_end 必须同时传入才会进行创建时间过滤

## 请求示例

```bash
curl --location --request GET 'https://your-domain.com/apimanager666/api/skill/addons-prodban/list?pageNum=1&pageSize=50&title=%E8%B4%A7%E8%BF%90%E6%96%B9&created_at_begin=&created_at_end=' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

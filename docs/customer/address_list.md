# 顾客-收货地址列表

> 路径：`GET /api/skill/customer/get-address-list`
> 此接口用于获取指定客户的所有收货地址列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `customer_id` | int | 否 | 客户 ID（不传时返回空数组） |

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 2444,
            "shop_id": 15,
            "customer_id": 558,
            "address_1": "宝安区宝民一路宝通大厦6楼",
            "address_2": "",
            "city": "深圳市",
            "country_code": "CN",
            "company": "",
            "first_name": "张",
            "last_name": "三",
            "email": "customer@example.com",
            "province_code": "GD",
            "zip": "518101",
            "phone": "+358 13133333333",
            "is_default": 2,
            "created_at": "2026-05-21 14:38:35",
            "updated_at": "2026-05-21 14:38:35",
            "country": {
                "code": "CX",
                "cn_name": "圣诞岛",
                "name": "Christmas Island"
            },
            "province": {
                "code": "JX",
                "country_code": "CN",
                "name": "Jiangxi"
            }
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array[Object] | 地址列表 |
| `id` | int | 地址 ID |
| `shop_id` | int | 店铺 ID |
| `customer_id` | int | 客户 ID |
| `address_1` | string | 详细地址 1 |
| `address_2` | string | 详细地址 2 |
| `city` | string | 城市 |
| `country_code` | string | 国家代码 |
| `company` | string | 公司名称 |
| `first_name` | string | 名 |
| `last_name` | string | 姓 |
| `email` | string | 邮箱 |
| `province_code` | string | 省份代码 |
| `zip` | string | 邮政编码 |
| `phone` | string | 电话号码 |
| `is_default` | int | 是否为默认地址。`1` = 默认地址，`2` = 非默认 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `country` | Object | 国家信息对象 |
| `province` | Object/null | 省份信息对象。`null` 表示无省份数据 |
| `code` | string | 国家代码 |
| `cn_name` | string | 国家中文名称 |
| `name` | string | 国家英文名称 |
| `code` | string | 省份代码 |
| `country_code` | string | 所属国家代码 |
| `name` | string | 省份名称 |

## 注意
1. `customer_id` 不传时接口返回空数组，传值后返回该客户的地址列表
2. 每个客户可能有多个地址，`is_default` 为 `1` 的是默认地址
3. `province` 可能为 `null`，取决于该国家是否有省份数据

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/customer/get-address-list?customer_id=558' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

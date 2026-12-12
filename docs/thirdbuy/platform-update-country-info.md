# 电商平台导流-平台-更新国家信息

> 路径：`POST /api/skill/addons-thirdbuy/update-country-info`
> 更新平台商品记录的国家信息（按国家分别配置跳转链接和优惠券，实现不同国家的用户跳转到不同链接）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 平台商品记录 ID（[电商平台导流-平台-商品列表](./platform-product-list.md) 返回的 list[].id） |
| `country_info` | array | 是 | 国家信息数组 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `country_info[].country_code` | string | 是 | 国家代码，如 `BD`、`BY` |
| `country_info[].url` | string | 是 | 该国家的跳转链接 |
| `country_info[].coupon_code` | string | 是 | 该国家的优惠券码 |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为平台商品记录 ID（不是商品 ID），可通过 [电商平台导流-平台-商品列表](./platform-product-list.md) 获取。
2. `country_info` 会整体替换该商品记录原有的国家信息，提交时请包含全部需要配置的国家。
3. 国家代码为 ISO 国家代码（如 BD=孟加拉国、BY=白俄罗斯）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/update-country-info' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 268,
  "country_info": [
    {
      "country_code": "BD",
      "url": "https://your-store.example/",
      "coupon_code": "3232"
    },
    {
      "country_code": "BY",
      "url": "https://your-store.example/",
      "coupon_code": "4343"
    }
  ]
}'
```

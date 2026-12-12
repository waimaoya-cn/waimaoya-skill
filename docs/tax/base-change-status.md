# 系统-基础税费-更改状态

> 路径：`POST /api/skill/tax/change-base-tax-status`
> 此接口用于开启或关闭某个国家的税费方案

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `country_code` | string | 是 | 国家简码 |
| `status` | int | 是 | 状态。`1` = 开启，`2` = 关闭 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. `country_code` 和 `status` 均为必填
2. `status=1` 表示开启该国家的税费方案，下单时将对发往该国的订单计算税费
3. `status=2` 表示关闭该国家的税费方案，下单时将不计算该国的税费

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/tax/change-base-tax-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "country_code": "US",
    "status": 1
}'
```

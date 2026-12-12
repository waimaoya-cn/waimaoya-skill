# 系统物流-列表

> 路径：`GET /api/skill/shipping/get-shipping-list`
> 此接口用于获取当前店铺的所有物流方案列表，包含各方案下的配送区域信息

## 请求参数

无需传参。

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request GET '{your-site-url}/api/skill/shipping/get-shipping-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

## 返回示例

`code` 为 `200` 表示调用成功；`code` 不为 `200` 表示调用失败。


```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 51,
                "shop_id": 15,
                "name": {
                    "text": "Strandard Shipping",
                    "lang_params": {
                        "cn": "标准物流",
                        "de": "standard shipping"
                    }
                },
                "priority": 1,
                "status": 1,
                "created_at": "2026-06-01 08:19:00",
                "updated_at": "2026-06-01 08:19:00",
                "zones": []
            }
        ],
        "total": 12,
        "pageSize": 20,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |

#### data 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `list` | array | 物流方案列表 |
| `total` | int | 总记录数 |
| `pageSize` | int | 每页条数 |
| `totalPage` | int | 总页数 |

#### list 子项字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 物流方案 ID |
| `shop_id` | int | 店铺 ID |
| `name` | object | 物流方案名称，多语言格式为 `{"text": "默认名称", "lang_params": {...}}` |
| `priority` | int | 优先级，数字越小越靠前 |
| `status` | int | 状态。`1` = 开启，`2` = 关闭 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `zones` | array | 该物流方案下的配送区域列表 |

#### zones 子项字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 配送区域 ID |
| `shipping_id` | int | 所属物流方案 ID |
| `name` | string | 配送区域名称 |

---

## 注意

GET 请求，无需传参。返回所有物流方案及其下绑定的配送区域（zones）。

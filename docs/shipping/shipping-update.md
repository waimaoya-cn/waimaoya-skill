# 系统物流-更新

> 路径：`POST /api/skill/shipping/update-shipping`
> 此接口用于更新物流方案。这是一个全量更新接口，需要传入物流方案 ID 以及完整信息

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | int | ✅ 必填 | 物流方案 ID |
| `name` | object | ✅ 必填 | 物流方案名称，多语言对象 |
| `name.text` | string | ✅ 必填 | 默认语言名称（英文） |
| `name.lang_params` | object | 否 | 其他语言名称，格式 `{"语言代码": "名称", ...}` |
| `priority` | int | ✅ 必填 | 优先级，数字越小排序越靠前 |
| `status` | int | ✅ 必填 | 状态。`1` = 开启，`2` = 关闭 |

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/shipping/update-shipping' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 51,
    "name": {
        "text": "Strandard Shipping",
        "lang_params": {
            "cn": "标准物流",
            "de": "standard shipping"
        }
    },
    "priority": 1,
    "status": 1
}'
```

## 返回示例

`code` 为 `200` 表示调用成功；`code` 不为 `200` 表示调用失败。


```json
{
    "code": 200,
    "data": {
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
        "updated_at": "2026-06-01 08:19:00"
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 更新后的物流方案信息 |

#### data 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 物流方案 ID |
| `shop_id` | int | 店铺 ID |
| `name` | object | 物流方案名称，多语言对象 |
| `name.text` | string | 默认语言名称 |
| `name.lang_params` | object | 其他语言名称 |
| `priority` | int | 优先级 |
| `status` | int | 状态。`1` = 开启，`2` = 关闭 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

---

## 注意

1. 所有字段均为必填
2. **这是一个全量更新接口**，`name` 和 `lang_params` 会完全覆盖原有数据
3. `priority` 数字越小越靠前排列

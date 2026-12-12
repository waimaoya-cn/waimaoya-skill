# 系统物流-创建

> 路径：`POST /api/skill/shipping/create-shipping`
> 此接口用于创建物流方案

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | object | ✅ 必填 | 物流方案名称，多语言对象 |
| `name.text` | string | ✅ 必填 | 默认语言名称（英文） |
| `name.lang_params` | object | 否 | 其他语言名称，格式 `{"语言代码": "名称", ...}` |
| `priority` | int | ✅ 必填 | 优先级，数字越小排序越靠前 |
| `status` | int | ✅ 必填 | 状态。`1` = 开启，`2` = 关闭 |

**校验说明**：`name` 必填（为空时创建失败，返回 `100501003` shipping 创建失败 | name is empty）。

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/shipping/create-shipping' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
        "id": 51
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 创建的物流方案信息 |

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

1. `name`、`priority`、`status` 为必填
2. `name.text` 为默认（英文）名称，必填；`name.lang_params` 为其他语言名称，选填
3. `priority` 数字越小越靠前排列

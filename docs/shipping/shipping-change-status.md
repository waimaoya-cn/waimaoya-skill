# 系统物流-更改状态

> 路径：`POST /api/skill/shipping/change-shipping-status`
> 此接口用于单独更新物流方案的启用/关闭状态

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | int | ✅ 必填 | 物流方案 ID |
| `status` | int | ✅ 必填 | 状态。`1` = 开启，`2` = 关闭 |

**错误码**：物流方案不存在时返回 `100501010`（shipping 更新状态失败）；`id` 为空时返回 `100501001`（shipping id 为空）。

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/shipping/change-shipping-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 47,
    "status": 2
}'
```

## 返回示例

`code` 为 `200` 表示调用成功；`code` 不为 `200` 表示调用失败。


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

---

## 注意

1. `id` 和 `status` 均为必填
2. 此接口仅用于切换物流方案的开启/关闭状态

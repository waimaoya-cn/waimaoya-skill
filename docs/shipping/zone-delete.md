# 系统物流-配送方案-删除

> 路径：`POST /api/skill/shipping/shipping-delete-zone`
> 此接口用于删除指定配送区域（Zone）

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | int | ✅ 必填 | 配送区域 ID |

**错误码**：删除失败时返回 `100501008`（shipping ZONE 删除失败）。

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/shipping/shipping-delete-zone' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 100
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

1. `id` 为必填，每次删除一个配送区域

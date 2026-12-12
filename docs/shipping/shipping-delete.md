# 系统物流-删除

> 路径：`POST /api/skill/shipping/delete-shipping`
> 此接口用于删除单个物流方案

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | int | ✅ 必填 | 要删除的物流方案 ID |

**错误码**：`id` 为空时返回 `100501005`（shipping 删除失败 | delete id is empty）。

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/shipping/delete-shipping' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 47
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

1. `id` 为必填，每次删除一个物流方案

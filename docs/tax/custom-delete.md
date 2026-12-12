# 删除自定义税费方案

`POST /api/skill/tax/delete-custom-tax`

删除自定义税费方案。

## 请求

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | ✅ | 方案 ID |

## 请求示例

```json
{
    "id": 22
}
```

## 响应示例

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
| `code` | number | `200` = 成功 |
| `message` | string | 执行描述 |
| `data` | array | 空数组 |

## 用法

```bash
'{"id":22}' | node scripts/proxy/api-call.js POST /api/skill/tax/delete-custom-tax
```

> ?? ????????????? `delete-custom-tax-tax`????2026-08-09?????? 404 Invalid Route?????? `delete-custom-tax`???? cURL ??????

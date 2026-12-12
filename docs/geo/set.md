# GEO-关闭功能

## 接口信息

- **接口地址**: `{your-site-url}/api/skill/geo/disable-geo`
- **基础 URL**: `{your-site-url}` 需替换为你自己的独立站 URL 地址，如 `https://your-domain.com/apimanager666`
- **请求方式**: `GET`
- **说明**: 关闭 GEO 功能。

## 认证

请求头中需要携带 `skill-access-token`：

| Header | 值 |
|--------|-----|
| `skill-access-token` | `{your-skill-access-token}` （请替换为你自己的 token） |

## 请求参数

无请求参数。

## 请求示例

### cURL

```bash
curl --location --request GET '{your-site-url}/api/skill/geo/disable-geo' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

## 返回结果

`code` 为 `200` 表示调用成功；`code` 不为 `200` 表示调用失败。

### 成功响应

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

### 返回字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 |

---

## 注意事项

1. 关闭后可通过 [GEO-获取状态](./get-status.md) 确认状态
2. 开启 GEO 功能请调用 [GEO-开启功能](./get.md)

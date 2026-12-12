# GEO-博客专辑-删除

## 接口信息

- **接口地址**: `{your-site-url}/api/skill/geo/blog-collection-delete`
- **基础 URL**: `{your-site-url}` 需替换为你自己的独立站 URL 地址，如 `https://your-domain.com/apimanager666`
- **请求方式**: `POST`
- **Content-Type**: `application/json`
- **说明**: 批量删除博客专辑 GEO 数据。

## 认证

请求头中需要携带 `skill-access-token`：

| Header | 值 |
|--------|-----|
| `skill-access-token` | `{your-skill-access-token}` （请替换为你自己的 token） |

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `ids` | array[int] | 是 | 博客专辑 GEO 数据 ID 数组 |

## 请求示例

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/geo/blog-collection-delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [1]
}'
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

1. `ids` 为博客专辑 GEO 数据 ID（非专辑 ID），可通过 [GEO-博客专辑-列表](./blog-collection-list.md) 或 [GEO-博客专辑-详细](./blog-collection-info.md) 获取
2. `ids` 缺失或非数组时接口返回错误
3. 删除为物理删除，不可恢复，请谨慎操作
4. `ids` 非数组时返回错误码 `101701004`

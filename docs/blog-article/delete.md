# 博客文章-删除

> 路径：`POST /api/skill/blog-article/delete`
> 此接口用于**批量删除**博客文章。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 文章 ID 数组，支持批量删除 |

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-article/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [474]
}'
```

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
| `data` | Array | 返回数据（成功时为空数组） |

## 注意

1. `ids` 为必填，支持一次传入多个文章 ID 批量删除
2. 删除操作不可逆，请谨慎使用
3. `ids` 缺失或非数组时返回错误码 `101701013`（article ids is empty or is not array）

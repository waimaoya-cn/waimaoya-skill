# 博客文章-批量更新发布状态

> 路径：`POST /api/skill/blog-article/change-publish-status`
> 此接口用于**批量更改博客文章的发布状态**。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 文章 ID 数组，支持批量操作 |
| `publish_status` | int | 是 | 发布状态。`1` 发布（已发布），`2` 取消发布（未发布） |

## 请求示例

### 发布

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-article/change-publish-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [474],
    "publish_status": 1
}'
```

### 批量取消发布

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-article/change-publish-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [474, 473],
    "publish_status": 2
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

1. `ids` 和 `publish_status` 均为必填
2. `publish_status` 只能为 `1`（发布）或 `2`（取消发布）
3. 支持批量操作

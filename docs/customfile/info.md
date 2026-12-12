# 自定义文件-详细

> 路径：`GET /api/skill/addons-customfile/info`
> 获取指定自定义文件的详细信息。配对接口：[自定义文件-列表](./list.md) | [自定义文件-更新](./update.md)；使用流程：先通过列表获取 `id` → 调用本接口获取详细信息 → 修改后通过更新提交。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 记录 ID，通过 [列表](./list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 18,
        "shop_id": 15,
        "status": 1,
        "file_name": "3232",
        "type": 2,
        "body_text": "",
        "body_url": "https://your-domain.com/",
        "created_at": "2026-07-08 10:07:47",
        "updated_at": "2026-07-08 10:07:47"
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 记录 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.file_name` | string | 文件访问路径 |
| `data.type` | int | 类型：`1` 文件内容，`2` 301 跳转，`3` 302 跳转 |
| `data.body_text` | string | 文件内容（`type = 1` 时有效） |
| `data.body_url` | string | 跳转目标 URL（`type = 2` 或 `3` 时有效） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意

1. `id` 为记录 ID，通过 [列表](./list.md) 获取。
2. 修改前建议先调用本接口获取完整数据，修改后通过 [更新](./update.md) 提交。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-customfile/info?id=18' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

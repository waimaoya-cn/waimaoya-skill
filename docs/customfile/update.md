# 自定义文件-更新

> 路径：`POST /api/skill/addons-customfile/update`
> 更新已有的自定义文件。`file_name` 不可修改为与其他记录重复的值。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 记录 ID，通过 [列表](./list.md) 或 [详细](./info.md) 获取 |
| `status` | int | 是 | 状态：`1` 开启，`2` 关闭 |
| `file_name` | string | 是 | 文件访问路径。全局唯一，不可修改为已存在的文件名 |
| `type` | int | 是 | 类型：`1` 文件内容，`2` 301 永久跳转，`3` 302 临时跳转 |
| `body_text` | string | 条件 | 文件内容，`type = 1` 时必填 |
| `body_url` | string | 条件 | 跳转目标 URL 路径，`type = 2` 或 `3` 时必填 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 9,
        "shop_id": 15,
        "status": 1,
        "file_name": "dafdafds/myx34343xxxxx2.txt",
        "type": 3,
        "body_text": "4352454",
        "body_url": "/products/detail?variant=7386",
        "created_at": "2023-09-12 15:18:39",
        "updated_at": "2023-09-18 11:34:47"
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
| `data.status` | int | 状态 |
| `data.file_name` | string | 文件访问路径 |
| `data.type` | int | 类型 |
| `data.body_text` | string | 文件内容 |
| `data.body_url` | string | 跳转目标 URL |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `id` 必填，请通过 [列表](./list.md) 或 [详细](./info.md) 获取
2. `file_name` 不可修改为已存在的文件名
3. `type = 1` 时 `body_text` 必填；`type = 2` 或 `3` 时 `body_url` 必填

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-customfile/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 9,
    "status": 1,
    "file_name": "dafdafds/myx34343xxxxx2.txt",
    "type": 3,
    "body_text": "4352454",
    "body_url": "/products/detail?variant=7386"
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 更新前先通过 [列表](./list.md) 或 [详细](./info.md) 获取 `id` 和完整数据。
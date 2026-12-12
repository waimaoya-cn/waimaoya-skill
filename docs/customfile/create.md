# 自定义文件-创建

> 路径：`POST /api/skill/addons-customfile/create`
> 创建新的自定义文件。`file_name` 全局唯一，重复创建将报错。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 状态：`1` 开启，`2` 关闭 |
| `file_name` | string | 是 | 文件访问路径。如 `robots.txt` 对应 `https://域名/robots.txt`。全局唯一，不可重复 |
| `type` | int | 是 | 类型：`1` 文件内容，`2` 301 永久跳转，`3` 302 临时跳转 |
| `body_text` | string | 条件 | 文件内容，`type = 1` 时必填 |
| `body_url` | string | 条件 | 跳转目标 URL 路径，`type = 2` 或 `3` 时必填 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "status": 1,
        "file_name": "MP_verify_OK8WAZPCCI5iPIfw1.txt",
        "type": 1,
        "body_text": "OK8WAZPCCI5iPIfw",
        "body_url": "",
        "created_at": "2026-07-08 10:18:34",
        "updated_at": "2026-07-08 10:18:34",
        "id": 19
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 新生成的记录 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态 |
| `data.file_name` | string | 文件访问路径 |
| `data.type` | int | 类型 |
| `data.body_text` | string | 文件内容 |
| `data.body_url` | string | 跳转目标 URL |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `file_name` 全局唯一，不可重复创建同一个文件名
2. `type = 1` 时 `body_text` 必填；`type = 2` 或 `3` 时 `body_url` 必填
3. 路径格式支持多级目录，如 `fd/22.html`、`dafdafds/xxxxx.txt`
4. 重复的 `file_name` 会创建失败并返回错误（code 101716002，message: file_name is exist），可在创建前通过 [列表](./list.md) 的 `file_name` 参数校验

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-customfile/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "file_name": "MP_verify_OK8WAZPCCI5iPIfw1.txt",
    "type": 1,
    "body_text": "OK8WAZPCCI5iPIfw",
    "body_url": ""
}'
```

## 补充说明（实测/建议）
1. > 💡 创建前建议用 [列表](./list.md) 的 `file_name` 参数校验是否已存在。
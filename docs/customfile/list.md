# 自定义文件-列表

> 路径：`GET /api/skill/addons-customfile/list`
> 获取自定义文件列表（分页）。配对接口：[自定义文件-创建](./create.md) | [自定义文件-更新](./update.md) | [自定义文件-详细](./info.md)；使用流程：先通过本接口列表查看已有项 → 创建/更新。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始 |
| `pageSize` | int | 否 | 每页条数 |
| `file_name` | string | 否 | 文件名称，全量匹配（非模糊搜索） |
| `status` | int | 否 | 状态：`1` 开启，`2` 关闭 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 17,
                "shop_id": 15,
                "status": 1,
                "file_name": "MP_verify_OK8WAZPCCI5iPIfw.txt",
                "type": 1,
                "body_text": "OK8WAZPCCI5iPIfw",
                "body_url": "",
                "created_at": "2026-03-25 10:10:26",
                "updated_at": "2026-03-25 10:10:26"
            }
        ],
        "total": 1,
        "pageSize": 2,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 自定义文件列表 |
| `data.list[].id` | int | 记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.list[].file_name` | string | 文件访问路径。如 `robots.txt` 对应访问 `https://域名/robots.txt`，`fd/22.html` 对应 `https://域名/fd/22.html` |
| `data.list[].type` | int | 类型：`1` 文件内容（使用 `body_text`），`2` 301 跳转（使用 `body_url`），`3` 302 跳转（使用 `body_url`） |
| `data.list[].body_text` | string | 文件内容，`type = 1` 时有效 |
| `data.list[].body_url` | string | 跳转目标 URL 路径，`type = 2` 或 `3` 时有效 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |

## 功能说明

### 类型 1 — 文件内容

设置一个自定义文件路径，访问该路径时返回 `body_text` 的内容作为页面内容。

例如 `file_name` 为 `robots.txt`，`body_text` 为对应内容，则访问 `https://域名/robots.txt` 即可看到设置的文本。

### 类型 2 / 3 — URL 跳转

设置一个自定义路径，访问时自动重定向到 `body_url` 指定的目标。

- **`type = 2`** → 301 永久跳转
- **`type = 3`** → 302 临时跳转

例如 `file_name` 为 `old-page`，`body_url` 为 `/products/new-product?variant=123`，`type = 2`，则访问 `https://域名/old-page` 会 301 重定向到 `/products/new-product?variant=123`。

## 注意

1. `file_name` 为全量匹配筛选（非模糊搜索）。
2. 使用流程：先通过本接口列表查看已有项 → [创建](./create.md) / [更新](./update.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-customfile/list?pageNum=1&pageSize=2&file_name=MP_verify_OK8WAZPCCI5iPIfw.txt&status=1' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

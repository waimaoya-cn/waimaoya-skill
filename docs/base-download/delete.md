# 下载文件-删除文件

> 路径：`POST /api/skill/base-download/delete`
> 删除文件。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 文件 id，从 [下载文件-列表](./list.md) 获取 |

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
| `data` | array | 删除成功时返回空数组 `[]` |

## 注意
1. `id`：文件 id，从 [下载文件-列表](./list.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base-download/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 68286
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 删除不可恢复。
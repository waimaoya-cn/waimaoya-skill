# 文件上传助手-删除

> 路径：`POST /api/skill/addons-fileupload/delete`
> 删除已上传的文件。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 文件 ID |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为文件 ID，可通过 [文件上传助手-列表](./list.md) 获取。
2. 删除后文件将无法访问，如需恢复需重新上传。
3. ⚠️ `id` 缺失或不存在时返回错误码 `103701002`（file delete fail | attachment is not exist），请确保传入已存在的文件 ID。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-fileupload/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 49840
}'
```

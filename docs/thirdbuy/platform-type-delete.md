# 电商平台导流-平台类型-删除

> 路径：`POST /api/skill/addons-thirdbuy/delete-platform-type`
> 删除自定义平台类型。删除后该自定义平台类型不再出现在平台类型列表中。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 自定义平台类型 ID |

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
1. `id` 为自定义平台类型 ID，可通过 [电商平台导流-平台类型-列表](./platform-type-list.md) 获取。
2. 系统平台（amazon、jd 等内置平台）不可以删除，该接口仅用于删除自定义平台。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/delete-platform-type' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 10
}'
```

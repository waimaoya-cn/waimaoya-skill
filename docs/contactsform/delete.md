# contacts自定义表单-删除

> 路径：`POST /api/skill/addons-contactsform/delete`
> 删除 contacts 自定义表单属性（按 ids 批量删除）。**系统 4 种类型不可删除**。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 属性 ID 数组，如 `[53]` |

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
| `data` | array | 返回数据，删除成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. **系统 4 种类型**（system_type 1~4：Name/Phone/Email/Message）不支持删除，只可更改文字内容及是否必填。
2. `ids` 支持批量删除，可传入多个属性 ID。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-contactsform/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [54]
}'
```

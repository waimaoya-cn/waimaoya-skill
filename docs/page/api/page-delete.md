# 自定义页面-删除

> 路径：`POST /api/skill/page/delete`
> 此接口用于**批量删除**自定义页面

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 页面 ID 数组，支持批量删除 |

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
| `data` | array | 返回数据（成功时为空数组） |

## 注意
1. `ids` 为必填，支持一次传入多个页面 ID 批量删除
2. 删除操作不可逆，请谨慎使用

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/page/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [386]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 批量删除，不可逆。
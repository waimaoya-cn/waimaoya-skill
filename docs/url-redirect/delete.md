# URL重定向-删除

> 路径：`POST /api/skill/redirect/delete`
> 此接口用于删除指定重定向记录，支持批量删除。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要删除的重定向记录 ID 数组，支持批量删除 |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据（成功时为空数组） |

## 注意
1. `ids` 为数组，支持一次删除多个重定向记录
2. 删除操作不可逆，请谨慎操作
3. 系统自动生成的重定向（`type 1~5`）也可通过此接口删除
4. `ids` 为空或非数组时返回 `code=100305003`；删除不存在的 ID 时接口仍返回 `code=200`（幂等，不报错）

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/redirect/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [489]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 删除操作不可逆，请谨慎操作。
2. ⚠️ 删除不可逆。
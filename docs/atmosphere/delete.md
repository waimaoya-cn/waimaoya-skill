# 节日装扮-删除

> 路径：`POST /api/skill/addons-atmosphere/delete`
> 批量删除节日装扮，通过 `ids` 数组指定要删除的节日装扮 ID 列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 节日装扮 ID 数组，如 `[13]`、`[12, 13]` |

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

1. `ids` 为节日装扮 ID 数组，可通过 [节日装扮-列表](./list.md) 获取。
2. 删除后该方案的头饰、飘落动画等装扮将不再显示，如需恢复需重新通过 [节日装扮-保存](./save.md) 创建。
3. `ids` 为空或非数组时返回 `code=108701003`；删除不存在的 ID 时返回 `code=108701004`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-atmosphere/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [13]
}'
```

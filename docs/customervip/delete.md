# 会员等级-删除

> 路径：`POST /api/skill/addons-customervip/delete`
> 批量删除会员等级，通过 `ids` 数组指定要删除的会员等级 ID 列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 会员等级 ID 数组，如 `[7]`、`[7, 8]` |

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

1. `ids` 为会员等级 ID 数组，可通过 [会员等级-列表](./list.md) 获取。
2. 删除后该会员等级不再可用，已设置该等级的顾客将不再享受对应折扣，如需恢复需重新通过 [会员等级-保存](./save.md) 创建。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-customervip/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [7]
}'
```

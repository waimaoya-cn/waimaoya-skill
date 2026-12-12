# 商品禁售-删除

> 路径：`POST /api/skill/addons-prodban/delete`
> 批量删除禁售方案。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 禁售方案 ID 数组，如 `[11]` |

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
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | array | 返回数据，成功时为空数组 |

## 注意

- 删除为物理删除，删除后方案及其关联的商品关系一并失效，且不可恢复，请谨慎操作
- 支持一次删除多个方案，ids 数组传多个方案 ID 即可
- ids 必须为数组，传入非数组时接口返回错误（`prodban ids empty or not array`）
- 删除的方案 ID 必须真实存在，传入不存在的 ID 时接口返回删除失败错误（`prodban delete fail`）

## 请求示例

```bash
curl --location --request POST 'https://your-domain.com/apimanager666/api/skill/addons-prodban/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[11]}'
```

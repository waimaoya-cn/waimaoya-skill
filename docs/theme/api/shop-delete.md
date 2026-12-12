# 店铺模版-删除

> 路径：`POST /api/skill/theme/shop-delete-theme`
> 删除指定的店铺模板。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 要删除的店铺模板 ID。从 [店铺模版-列表](./shop-list.md)  返回值中的 `id` 获取 |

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
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. `theme_id` 从 [店铺模版-列表](./shop-list.md)  获取
2. 删除前请确认该模板不是当前启用的默认模板（`is_default = 1`），默认模板不可删除
3. 删除操作不可恢复，请谨慎操作

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme/shop-delete-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":64}'
```

## 补充说明（实测/建议）
1. > ⚠️ 不可删除 `is_default = 1` 的当前生效模版。删除不可恢复。
2. ⚠️ 删除操作不可恢复。
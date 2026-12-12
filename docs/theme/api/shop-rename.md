# 店铺模版-重命名

> 路径：`POST /api/skill/theme/rename-theme`
> 对指定的店铺模板进行重命名。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 要重命名的店铺模板 ID。从 [店铺模版-列表](./shop-list.md)  返回值中的 `id` 获取 |
| `new_name` | string | 是 | 新的模板名称 |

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
2. 重命名后可在 [店铺模版-列表](./shop-list.md)  中确认名称已更新

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme/rename-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":832,"new_name":"B2C New Mirox模版11"}'
```

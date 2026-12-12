# 店铺模版-发布

> 路径：`POST /api/skill/theme/publish-theme`
> 将指定的店铺模板发布为当前生效模板。发布后，该模板的 `is_default` 变为 `1`，前台商城展示该模板。一个店铺同时只能有一个发布的模板。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 要发布的店铺模板 ID。从 [店铺模版-列表](./shop-list.md) 返回值中的 `id` 获取 |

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
1. `theme_id` 从 [店铺模版-列表](./shop-list.md) 获取
2. 发布后该模板的 `is_default` 变为 `1`（即默认模板），可在 [店铺模版-列表](./shop-list.md) 中验证
3. 一个店铺同时只能有一个发布的模板，发布新模板后原来的发布模板自动失效
4. 只有 `is_default = 1` 的模板前台商城才生效，其余 `is_default = 2` 的模板前台不生效

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme/publish-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":832}'
```

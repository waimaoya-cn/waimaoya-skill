# 系统模版-添加到店铺

> 路径：`POST /api/skill/theme/shop-add-theme`
> 将一个系统模板添加到当前店铺，生成一个独立的店铺模板。同一个系统模板可多次添加。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_identity` | string | 是 | 系统模板的 `identity`。从 [系统模版-列表](./system-list.md)   获取 |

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
1. `theme_identity` 从 [系统模版-列表](./system-list.md)  获取
2. 同一个系统模板可多次添加，每次生成独立的店铺模板实例
3. 添加后可在 [店铺模版-列表](./shop-list.md)  查看新增的模板

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme/shop-add-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_identity":"new_default_theme"}'
```

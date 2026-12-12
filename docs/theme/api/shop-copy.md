# 店铺模版-复制

> 路径：`POST /api/skill/theme/copy-theme`
> 复制指定的店铺模板，生成一个新的店铺模板。新模板将继承原模板的所有配置（包括名称、样式、布局等），之后可独立编辑。复制后可在 [店铺模版-列表](./shop-list.md)  查看新增的模板。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 被复制的店铺模板 ID。从 [店铺模版-列表](./shop-list.md) 返回值中的 `id` 获取 |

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
2. 复制后生成的新模板可在 [店铺模版-列表](./shop-list.md)  中查看
3. 新模板继承原模板的全部配置，与原模板独立，互不影响

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme/copy-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":831}'
```

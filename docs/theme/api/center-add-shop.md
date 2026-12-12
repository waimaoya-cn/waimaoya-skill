# 模版中心-添加到店铺

> 路径：`POST /api/skill/theme/center-add-theme-to-shop`
> 将模板中心的某个已装修好的模板导入到当前店铺，生成一个独立的店铺模板。导入后该模板的页面布局、配置等全部带入，可在 [店铺模版-列表](./shop-list.md)  中查看。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 模板中心模板 ID。从 [模版中心-列表](./center-list.md) 返回值 `list` 中的 `id` 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_theme_id": 1073
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据，含导入结果 `shop_theme_id` |
| `data.shop_theme_id` | int | 导入后生成的店铺模板 ID（实测返回如 1073，可通过 [店铺模版-列表](./shop-list.md) 核对） |

## 注意
1. `theme_id` 从 [模版中心-列表](./center-list.md)  获取
2. 导入后生成的店铺模板可在 [店铺模版-列表](./shop-list.md)  中查看
3. 同一个模板中心模板可以多次导入，每次生成独立的店铺模板
4. 导入后如需前台生效，需通过 [店铺模版-发布](./shop-publish.md)   发布
5. 实测返回 `data.shop_theme_id` 为导入后生成的店铺模板 ID（整数），与店铺模版列表中的新记录一致

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme/center-add-theme-to-shop' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":830}'
```

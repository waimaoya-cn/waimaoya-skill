# 模版中心-列表

> 路径：`GET /api/skill/theme/get-theme-center-list`
> 获取模板中心的模板列表。模板中心提供系统预设的、已装修好的模板，可作为快速搭建店铺的起点。通过  [模版中心-添加到店铺](./center-add-shop.md)  可将模板导入到店铺。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页数量，默认 `20` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 830,
                "shop_id": 0,
                "identity": "default_theme",
                "name": "111",
                "img": "system/theme/waimaoya_default.png",
                "description": "222",
                "is_default": 2,
                "updated_at": "2026-06-05 14:58:36",
                "created_at": "2026-06-05 14:58:36",
                "remote_id": 0
            }
        ],
        "total": 5,
        "pageSize": 20,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 模板中心数据 |
| `list` | array | 模板列表 |
| `total` | int | 总记录数 |
| `pageSize` | int | 每页数量 |
| `totalPage` | int | 总页数 |
| `id` | int | 模板中心模板 ID |
| `shop_id` | int | 固定为 `0`（模板中心模板不属于任何店铺） |
| `identity` | string | 对应的系统模板标识。导入后店铺模板会沿用此 `identity` |
| `name` | string | 模板名称 |
| `img` | string | 模板缩略图路径。完整 URL = `public_url` + `img`，其中 `public_url` 从 [得到网站基础URL](../../shop-info/site_base_url.md)获取 |
| `description` | string | 模板描述 |
| `is_default` | int | 模板中心始终为 `2` |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |
| `remote_id` | int | 远程 ID，用于数据同步 |

## 注意
1. 模板中心模板的 `shop_id` 固定为 `0`，表示不属于任何店铺
2. 模板中心模板是已装修好的成品，包含完整的页面布局和配置
3. 导入到店铺成为店铺模板后，可在 [店铺模版-列表](./shop-list.md)  中查看
4. `img` 完整 URL 通过 `public_url` + `img` 拼接

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/theme/get-theme-center-list' \
--header 'skill-access-token: {your-skill-access-token}'
```

# 菜单树-创建

> 路径：`POST /api/skill/menu/create`
> 此接口用于创建一个新的菜单树（包含多级菜单子项）。成功后 `data` 返回空数组，可通过 [菜单树-列表](./list.md) 或 [菜单树-详细](./info.md) 查询创建结果。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `menu_name` | string | 是 | 菜单树名称 |
| `translate_type` | int | 否 | 多语言翻译类型（需开启多语言插件）。`1` = 强制翻译（覆盖已有翻译），`2` = 仅翻译空值，`3` = 不翻译（默认） |
| `menu_items` | array[object] | 否 | 菜单子项数组，支持多级嵌套。每级通过 `child` 字段包含下级子项。不传或传空数组时将创建不包含子项的菜单树 |
| `id` | int | 否 | 创建/新增时留空 `""`，系统自动生成 |
| `name` | string | 是 | 菜单子项名称 |
| `url_type` | int | 否 | 链接类型 code。值从 [菜单-Url选择器](./url-select.md) 获取，对应返回值中的 `code` 字段。缺省为 `0`（无链接） |
| `url_value` | string | 否 | 链接值。对应 [菜单-Url选择器](./url-select.md) 返回值中的 `url` 字段。不同 `url_type` 对应的 `url` 格式见下表。缺省为空 |
| `object_id` | int | 否 | 链接类型对应的实体 ID（如商品 ID、页面 ID 等）。固定链接类型或无实体时留空，缺省为 `0` |
| `object_title` | string | 否 | 对应实体的显示标题 |
| `open_new` | int | 否 | 是否新窗口打开。`1` = 是，`2` = 否。缺省为 `2` |
| `is_hidden` | int | 否 | 是否隐藏。`1` = 是，`2` = 否。缺省为 `2` |
| `child` | array[object] | 否 | 下级子菜单数组，结构同 `menu_items`，支持无限级嵌套。无子项传空数组 `[]` |

## 返回示例

创建成功后返回空数组，创建结果可通过 [菜单树-列表](./list.md) 或 [菜单树-详细](./info.md) 查询：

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

## 附加表格（枚举/配置）

| code | text | url | 说明 |
|------|------|-----|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义 URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页（指定专辑） | `/collections` | 专辑列表入口 |

> **url 拼接规则**：
> - 固定链接（code 1、7、9、10、11、12）：`url_value` 直接取表中 `url` 的值
> - 动态链接（code 2、3、4、5、6）：将 `url` 中的 `{handle}` 替换为所选实体的 handle
>   - 例：商品 handle 为 `diamond-chain-earrings-02d9fu8a`，code=3 → `url_value` = `/products/diamond-chain-earrings-02d9fu8a`
> - code 8（自定义 URL）：手动填写任意完整 URL，如 `https://example.com/page`

## 注意
1. `menu_name` 必填；`menu_items` 不传或传空数组时，将创建一个不包含子项的菜单树
2. 创建时 `menu_items` 中各项的 `id` 留空即可，系统会自动分配
3. `child` 支持无限级嵌套，构建多级菜单结构
4. `url_type` 和对应的 `object_id` / `url_value` 需匹配，固定链接类型（如首页、联系我们）无需 `object_id`
5. `translate_type` 缺省为 `3`（不翻译），仅在开启多语言插件时生效

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/menu/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "menu_name": "terry tree",
    "translate_type": 3,
    "menu_items": [
        {
            "id": "",
            "name": "Home",
            "url_type": 1,
            "url_value": "/",
            "object_id": "",
            "object_title": "",
            "open_new": 2,
            "is_hidden": 2,
            "child": []
        },
        {
            "id": "",
            "name": "Collections",
            "url_type": 2,
            "url_value": "/collections/spu",
            "object_id": 366,
            "object_title": "智能专辑：spu",
            "open_new": 2,
            "is_hidden": 2,
            "child": [
                {
                    "id": "",
                    "name": "Dress",
                    "url_type": 2,
                    "url_value": "/collections/outdoor-lighting-atx0mv5u",
                    "object_id": 360,
                    "object_title": "Outdoor Lighting",
                    "open_new": 2,
                    "is_hidden": 2,
                    "child": []
                }
            ]
        }
    ]
}'
```

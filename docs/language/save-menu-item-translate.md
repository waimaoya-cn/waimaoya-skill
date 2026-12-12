# 插件：多语言-保存菜单子项翻译

> 路径：`POST /api/skill/addons-language/save-menu-item-translate`
> 保存菜单项的多语言翻译。`menu_item_translate` 每项只需传 `lang_code` 和 `name`。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `menu_item_id` | string/int | 是 | 菜单项 ID |
| `menu_item_translate` | Array[Object] | 是 | 翻译数据列表。每项只需 `lang_code` 和 `name` |
| `lang_code` | string | 是 | 语言简码。从 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 获取 |
| `name` | string | 是 | 翻译后的菜单项名称 |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 成功时为空数组 `[]` |

## 注意
1. 编辑前：先通过 [插件：多语言-获取菜单子项翻译](./get-menu-item-translate.md) 获取当前翻译数据
2. `menu_item_translate` 每项只需 `lang_code` 和 `name` 两个字段
3. 与商品/专辑等翻译类似，支持分批保存：一次只传部分语言，其他语言后续再保存

## 请求示例

### 请求体 JSON

```json
{
    "menu_item_id": "2185",
    "menu_item_translate": [
        { "lang_code": "cn", "name": "首页" },
        { "lang_code": "ja", "name": "ホーム" },
        { "lang_code": "de", "name": "Startseite" }
    ]
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-menu-item-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"menu_item_id":"2185","menu_item_translate":[{"lang_code":"cn","name":"首页"},{"lang_code":"ja","name":"ホーム"},{"lang_code":"de","name":"Startseite"}]}'
```

{% raw %}

# 模版装修-模板文件内容-获取

> 路径：`POST /api/skill/theme-liquid/get-file-content`
> 获取指定店铺模板中某个文件的内容。`dir_name` 和 `file_name` 需从 [模版装修-模板文件树](./file-tree.md) 获取。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 店铺模板 ID。从 [店铺模版-列表](./shop-list.md)  获取 |
| `dir_name` | string | 是 | 文件夹名称。从 [模版装修-模板文件树](./file-tree.md) 返回的文件夹名获取，可选值：`assets`、`config`、`layout`、`locales`、`sections`、`snippets`、`templates` |
| `file_name` | string | 是 | 文件名称。从文件树中对应文件夹下的文件名获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "file_content": {
            "id": 0,
            "is_system": true,
            "content": "{%- comment -%}\nThis is a comment block\n{%- endcomment -%}\n<!doctype html>\n<html lang=\"{{ shop.language_code }}\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>{{ shop.meta_info.meta_title }}</title>\n  {{ 'base.css' | asset_url | stylesheet_tag }}\n</head>\n<body>\n  {% sections 'header-group' %}\n  <div class=\"main-content\">\n    {{ content_for_layout }}\n  </div>\n  {% sections 'footer-group' %}\n</body>\n</html>"
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 文件内容数据 |
| `id` | int | 文件 ID（原始文件为 `0`） |
| `is_system` | bool | 是否为系统模版文件。`true` = 系统模版文件（系统自带），`false` = 用户在代码编辑器自己添加的文件 |
| `content` | string | 文件内容 |

## 注意
1. `dir_name` 和 `file_name` 需先从 [模版装修-模板文件树](./file-tree.md) 获取
2. `dir_name` 的有效值为文件树中的 7 个文件夹名：`assets`、`config`、`layout`、`locales`、`sections`、`snippets`、`templates`
3. `is_system = true` 表示该文件是系统模版文件（系统自带）；`is_system = false` 表示该文件是用户在代码编辑器自己添加的文件
4. 读取文件内容后，可通过模板文件保存接口进行修改和保存

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme-liquid/get-file-content' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":"832","dir_name":"layout","file_name":"theme.liquid"}'
```

## 补充说明（实测/建议）
1. 内容编辑建议写入本地文件、修改后通过 `--data` 方式提交。

{% endraw %}

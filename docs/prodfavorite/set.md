# 商品收藏-保存配置

> 路径：`POST /api/skill/addons-prodfavorite/set`
> 保存/更新商品收藏功能的配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开关：`1` 开启，`2` 关闭 |
| `is_show_top` | int | 是 | 顶部 Header 是否显示收藏图标：`1` 显示，`2` 不显示 |
| `is_show_sidebar` | int | 是 | 侧栏是否显示收藏图标：`1` 显示，`2` 不显示 |
| `default_name` | object | 是 | 默认收藏夹名称。`name` 为默认语言文本，`lang_params` 为各语言版本 |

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
1. `default_name` 中的 `lang_params` 按语言代码填写对应名称，前台将根据当前语言展示对应文本
2. 所有字段均为必填，不能为空

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfavorite/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 2,
    "is_show_top": 1,
    "is_show_sidebar": 2,
    "default_name": {
        "name": "favorites 123",
        "lang_params": {
            "cn": "收藏夹123",
            "ja": "お気に入り123",
            "tw": "收藏夾123",
            "it": "Preferiti 123",
            "de": "Favoriten 123",
            "fr": "Favoris 123"
        }
    }
}'
```

## 补充说明（实测/建议）
1. > **必须先 get 再 set**。set 按字段更新：未提交字段保持原值（实测确认不会清空）；仍建议把 4 个字段（含完整 `default_name` 多语言）一起提交。
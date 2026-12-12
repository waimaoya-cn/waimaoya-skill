# 商品收藏-获取配置

> 路径：`GET /api/skill/addons-prodfavorite/get`
> 获取商品收藏功能的配置信息，包括插件开关、图标显示位置、默认收藏夹名称。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "is_show_top": 1,
        "is_show_sidebar": 1,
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
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 插件开关：`1` 开启，`2` 关闭 |
| `data.is_show_top` | int | 顶部 Header 是否显示收藏图标：`1` 显示，`2` 不显示 |
| `data.is_show_sidebar` | int | 侧栏是否显示收藏图标：`1` 显示，`2` 不显示 |
| `data.default_name` | object | 默认收藏夹名称，支持多语言。`name` 为默认值，`lang_params` 为各语言版本 |

## 注意

1. 配对接口：[商品收藏-保存配置](./set.md)；使用流程：先通过本接口获取当前配置 → 修改 → 调用 Set 接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodfavorite/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

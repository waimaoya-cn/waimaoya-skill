# 插件：多语言-获取配置

> 路径：`GET /api/skill/addons-language/get`
> 获取店铺多语言插件的当前配置。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "auto_change_by_browser_lang": 1,
        "front_show_position": 3,
        "default_use_translate": 1,
        "product_second_search": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 多语言配置数据 |
| `status` | int | 多语言插件开关。`1` = 开启，`2` = 关闭 |
| `auto_change_by_browser_lang` | int | 根据浏览器语言自动切换。`1` = 开启，`2` = 关闭。开启后根据用户浏览器语言自动切换对应语言，无对应语言时显示店铺默认语言 |
| `front_show_position` | int | 语言切换器显示位置。`1` = 顶部，`2` = 底部，`3` = 顶部和底部 |
| `default_use_translate` | int | 默认语言翻译。`1` = 开启，`2` = 关闭。当商品内容是 A 语言但店铺默认语言改为 B 语言时，开启后商品数据加载 B 语言翻译，而非显示 A 语言原文 |
| `product_second_search` | int | 产品翻译二次搜索。`1` = 开启，`2` = 关闭。开启后翻译语言下搜索结果为空时，会对产品原始数据再次搜索并返回结果 |

## 注意
1. 修改配置请使用 [插件：多语言-保存配置](./config-set.md)
2. 建议先获取当前配置，在此基础上修改后保存

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-language/get' \
--header 'skill-access-token: {your-skill-access-token}'
```

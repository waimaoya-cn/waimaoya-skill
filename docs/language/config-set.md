# 插件：多语言-保存配置

> 路径：`POST /api/skill/addons-language/set`
> 保存多语言插件的全部配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 多语言插件开关。`1` = 开启，`2` = 关闭 |
| `auto_change_by_browser_lang` | int | 是 | 根据浏览器语言自动切换。`1` = 开启，`2` = 关闭。开启后根据用户浏览器语言自动切换对应语言，无对应语言时显示店铺默认语言 |
| `front_show_position` | int | 是 | 语言切换器显示位置。`1` = 顶部，`2` = 底部，`3` = 顶部和底部 |
| `default_use_translate` | int | 是 | 默认语言翻译。`1` = 开启，`2` = 关闭。当商品内容是 A 语言但店铺默认语言改为 B 语言时，开启后商品数据加载 B 语言翻译，而非显示 A 语言原文 |
| `product_second_search` | int | 是 | 产品翻译二次搜索。`1` = 开启，`2` = 关闭。开启后翻译语言下搜索结果为空时，会对产品原始数据再次搜索并返回结果 |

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
1. 完整链路：先通过 [插件：多语言-获取配置](./config-get.md)获取当前值，修改后提交保存
2. 各字段详细含义见 [插件：多语言-获取配置](./config-get.md) 的字段说明

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status":1,"default_use_translate":2,"product_second_search":1,"auto_change_by_browser_lang":1,"front_show_position":3}'
```

## 补充说明（实测/建议）
1. 保存多语言插件配置。⚠️ 全量覆盖，务必先 [获取配置](./config-get.md) 再修改。
2. ⚠️ 全量覆盖——先 [获取](./config-get.md) 获取所有字段值再修改。
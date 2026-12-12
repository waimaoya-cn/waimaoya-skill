# 商品批发价格-获取配置

> 路径：`GET /api/skill/addons-wholesale/get`
> 获取「商品批发价格」插件的配置信息，包括插件开启状态（`status`）和前台展示的装修样式（`diy_config`）。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "diy_config": {
            "price_color": "#EE04DB",
            "price_color_type": 1,
            "text_color": "#333333",
            "background_color": "#f9f9f9",
            "text_size": "small"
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
| `data.status` | int | 插件开启状态，`1` 开启，`2` 关闭 |
| `data.diy_config` | object | 装修设计（前台批发价格的展示样式），见下方「diy_config 字段说明」 |
| `price_color_type` | int | 价格颜色类型：`1` 默认，`2` 自定义 |
| `price_color` | string | 自定义价格颜色，当 `price_color_type` 值为 `2`（自定义）时有效，格式为十六进制色值（如 `#EE04DB`） |
| `text_color` | string | 文字颜色，格式为十六进制色值（如 `#333333`） |
| `background_color` | string | 背景色，格式为十六进制色值（如 `#f9f9f9`） |
| `text_size` | string | 文字大小，只能从这 3 个里面取一个值：`small`、`middle`、`big`，分别对应：小、中、大 |

## 注意
1. 本 API 与 [商品批发价格-保存配置](./set.md) 配对使用，获取配置后可修改参数，再调用保存配置接口提交。
2. `diy_config` 里的颜色都是十六进制色值格式（`#` 开头）。
3. `text_size` 的取值只能是 `small`、`middle`、`big` 三个中的一个。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-wholesale/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

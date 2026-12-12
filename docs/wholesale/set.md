# 商品批发价格-保存配置

> 路径：`POST /api/skill/addons-wholesale/set`
> 保存「商品批发价格」插件的配置信息，包括插件开启状态（`status`）和前台展示的装修样式（`diy_config`）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开启状态，`1` 开启，`2` 关闭 |
| `diy_config` | object | 是 | 装修设计（前台批发价格的展示样式），见下方「diy_config 字段说明」 |
| `price_color_type` | int | 是 | 价格颜色类型：`1` 默认，`2` 自定义 |
| `price_color` | string | 否 | 自定义价格颜色，当 `price_color_type` 值为 `2`（自定义）时有效，格式为十六进制色值（如 `#EE04DB`） |
| `text_color` | string | 是 | 文字颜色，格式为十六进制色值（如 `#333333`） |
| `background_color` | string | 是 | 背景色，格式为十六进制色值（如 `#f9f9f9`） |
| `text_size` | string | 是 | 文字大小，只能从这 3 个里面取一个值：`small`、`middle`、`big`，分别对应：小、中、大 |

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
| `data` | array | 保存成功时返回空数组 `[]` |

## 注意
1. 本 API 与 [商品批发价格-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. `diy_config` 里的颜色都是十六进制色值格式（`#` 开头）。
3. `text_size` 的取值只能是 `small`、`middle`、`big` 三个中的一个，分别对应：小、中、大。
4. `price_color` 只有在 `price_color_type` 为 `2`（自定义）时才有效。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-wholesale/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "diy_config": {
        "price_color": "#EE04DB",
        "price_color_type": 1,
        "text_color": "#333333",
        "background_color": "#f9f9f9",
        "text_size": "small"
    }
}'
```

## 补充说明（实测/建议）
1. 本 API 与 [商品批发价格-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. > ⚠️ 批发价格数据（买几个享什么价）在**商品编辑页**为每个规格设置，**非本插件 API**；本插件只控制开关与展示样式。
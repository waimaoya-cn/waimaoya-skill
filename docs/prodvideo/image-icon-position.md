# 商品视频-图标位置-下拉条

> 路径：`GET /api/skill/addons-prodvideo/positions`
> 商品视频-图标位置下拉条，返回前台商城商品详情页，视频播放图标可以选择的 9 种位置（九宫格）。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "text": "上左",
            "code": "top_left"
        },
        {
            "text": "上中",
            "code": "top_middle"
        },
        {
            "text": "上右",
            "code": "top_right"
        },
        {
            "text": "中左",
            "code": "middle_left"
        },
        {
            "text": "中中",
            "code": "middle_middle"
        },
        {
            "text": "中右",
            "code": "middle_right"
        },
        {
            "text": "下左",
            "code": "bottom_left"
        },
        {
            "text": "下中",
            "code": "bottom_middle"
        },
        {
            "text": "下右",
            "code": "bottom_right"
        }
    ],
    "message": "success"
}
```

## 返回字段
`data` 数组每个元素的字段说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Array | 图标位置列表，共 9 种位置（九宫格） |
| `text` | String | 位置的文字说明（上左、上中、上右、中左、中中、中右、下左、下中、下右） |
| `code` | String | 位置的代码值，保存配置时 `position` 字段使用该值 |

## 附加表格（枚举/配置）

| text | code |
|------|------|
| 上左 | `top_left` |
| 上中 | `top_middle` |
| 上右 | `top_right` |
| 中左 | `middle_left` |
| 中中 | `middle_middle` |
| 中右 | `middle_right` |
| 下左 | `bottom_left` |
| 下中 | `bottom_middle` |
| 下右 | `bottom_right` |

## 注意
1. 该接口用于 [商品视频-保存配置](./set.md) 中 `position` 字段的取值选择。
2. 9 种位置对应商品详情页图片区域的九宫格布局。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodvideo/positions' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > 返回 `data` 为数组，每项 `{text, code}`（实测确认）：`top_left/top_middle/top_right/middle_left/middle_middle/middle_right/bottom_left/bottom_middle/bottom_right`；`code` 用作 set 的 `position`。
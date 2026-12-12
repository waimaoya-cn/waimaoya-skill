# 商品视频-图标大小-下拉条

> 路径：`GET /api/skill/addons-prodvideo/sizes`
> 商品视频-图标大小下拉条，返回前台商城商品详情页，视频播放图标显示大小的可选项（小、中、大）。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "text": "小",
            "code": "small"
        },
        {
            "text": "中",
            "code": "middle"
        },
        {
            "text": "大",
            "code": "large"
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
| `data` | Array | 图标大小列表，共 3 种大小 |
| `text` | String | 大小的文字说明（小、中、大） |
| `code` | String | 大小的代码值，保存配置时 `size` 字段使用该值 |

## 附加表格（枚举/配置）

| text | code |
|------|------|
| 小 | `small` |
| 中 | `middle` |
| 大 | `large` |

## 注意
1. 该接口用于 [商品视频-保存配置](./set.md) 中 `size` 字段的取值选择。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodvideo/sizes' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > 返回 `data` 为数组，每项 `{text, code}`（实测确认）：`small/middle/large`；`code` 用作 set 的 `size`。
# B2B询价表-获取配置

> 路径：`GET /api/skill/addons-b2binquiresheet/get`
> 获取 B2B 询价表插件的配置信息，包括开关状态、展示位置、展示范围、询盘模式等。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "show_in_collection": 1,
        "show_in_product": 1,
        "position": 4,
        "form_show_type": 1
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
| `data.show_in_collection` | int | 商品专辑页展示：`1` 开启（显示侧栏询盘单列表），`2` 关闭 |
| `data.show_in_product` | int | 商品详情页展示：`1` 开启（显示侧栏询盘单列表），`2` 关闭 |
| `data.position` | int | 显示位置：`1` 左上，`2` 左，`3` 左下，`4` 右上，`5` 右，`6` 右下。从未保存过配置时返回空字符串 |
| `data.form_show_type` | int | 询盘模式：`1` 弹窗（当前页显示），`2` 跳转（独立页面） |

## 注意

1. 本插件仅适用于 B2B 店铺（B2C 店铺不支持）。
2. 需在店铺开通该插件（addons）后方可调用，否则接口返回 addons not permit 错误。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-b2binquiresheet/get' \
--header 'skill-access-token: {your-skill-access-token}'
```

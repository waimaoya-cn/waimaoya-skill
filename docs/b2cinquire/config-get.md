# B2C商品询盘-获取配置

> 路径：`GET /api/skill/addons-b2cinquire/get`
> 获取 B2C 商品询盘插件的配置信息，包括询盘表单电话字段设置、商品详情页按钮显示控制等。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "inquire_phone_status": 2,
        "is_show_add_to_cart": 1,
        "is_show_buy_it_now": 1,
        "is_show_inquire_now": 1
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.inquire_phone_status` | int | 询盘表单电话显示类型：`1` 必填，`2` 选填，`3` 隐藏（表单不显示电话输入框） |
| `data.is_show_add_to_cart` | int | 是否显示"加入购物车"按钮：`1` 显示，`2` 隐藏 |
| `data.is_show_buy_it_now` | int | 是否显示"立即购买"按钮：`1` 显示，`2` 隐藏 |
| `data.is_show_inquire_now` | int | 是否显示"询价"按钮：`1` 显示，`2` 隐藏 |

## 注意

无特殊注意事项。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-b2cinquire/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

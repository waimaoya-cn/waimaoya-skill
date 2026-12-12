# B2C商品询盘-保存配置

> 路径：`POST /api/skill/addons-b2cinquire/set`
> 保存/更新 B2C 商品询盘插件的配置，控制商品详情页按钮显示和询盘表单字段设置。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `inquire_phone_status` | int | 是 | 询盘表单电话显示类型：`1` 必填，`2` 选填，`3` 隐藏（表单不显示电话输入框） |
| `is_show_add_to_cart` | int | 是 | 是否显示"加入购物车"按钮：`1` 显示，`2` 隐藏 |
| `is_show_buy_it_now` | int | 是 | 是否显示"立即购买"按钮：`1` 显示，`2` 隐藏 |
| `is_show_inquire_now` | int | 是 | 是否显示"询价"按钮：`1` 显示，`2` 隐藏 |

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

1. 四个字段均为必填
2. 如需纯询盘模式（隐藏购买按钮），将 `is_show_add_to_cart` 和 `is_show_buy_it_now` 设为 `2`
3. `inquire_phone_status = 3` 时表单完全隐藏电话栏，顾客无需填写电话即可提交询盘

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"inquire_phone_status":2,"is_show_add_to_cart":1,"is_show_buy_it_now":1,"is_show_inquire_now":1}'
```

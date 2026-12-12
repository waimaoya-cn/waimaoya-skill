# 系统-验证码设置-获取

> 路径：`GET /api/skill/system-setting/captcha-get`
> 此接口用于获取验证码相关设置

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "manager_login": 2,
        "front_register_account": 1,
        "front_contacts": 1,
        "product_review": 1,
        "b2b_inquire": 1,
        "b2c_inquire": 1,
        "b2b_inquire_sheet": 1,
        "length": 4,
        "str_type": 1,
        "expire": 480,
        "bg_color": "random",
        "font_color": "#F7F4F4",
        "vert_color": "random",
        "text_position": "center",
        "text_angle": "center"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 验证码设置数据 |
| `manager_login` | int | 商家端后台登录验证码。`1` = 开启，`2` = 关闭 |
| `front_register_account` | int | 前台商城注册账户验证码。`1` = 开启，`2` = 关闭 |
| `front_contacts` | int | 前台商城 Contacts 验证码。`1` = 开启，`2` = 关闭 |
| `product_review` | int | 前台商城商品评论验证码。`1` = 开启，`2` = 关闭 |
| `b2b_inquire` | int | B2B 店铺前台商城询盘验证码。`1` = 开启，`2` = 关闭 |
| `b2b_inquire_sheet` | int | B2B 店铺前台商城询盘表验证码。`1` = 开启，`2` = 关闭 |
| `b2c_inquire` | int | B2C 店铺前台商城询盘验证码。`1` = 开启，`2` = 关闭 |
| `length` | int | 验证码长度。`4`、`5`、`6` |
| `str_type` | int | 验证码类型。`1` = 仅数字，`2` = 仅字母，`3` = 数字和字母 |
| `expire` | int | 验证码过期时间，单位：秒 |
| `bg_color` | string | 验证码背景色。`random` 或固定颜色值 |
| `font_color` | string | 验证码字体颜色。`random` 或固定颜色值 |
| `vert_color` | string | 验证码干扰线颜色。`random` 或固定颜色值 |
| `text_position` | string | 验证码文本位置。`random` 或 `center` |
| `text_angle` | string | 验证码旋转角度。`rotate` 或 `center` |

## 注意
1. GET 请求，无需传参
2. 与 [系统-验证码设置-保存](./captcha_set.md)  配套使用，get 获取配置，set 保存配置

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/captcha-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

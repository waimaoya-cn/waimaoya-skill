# 网站安全-页面类型

> 路径：`GET /api/skill/addons-securepay/get-site-secure-types`
> 获取网站安全支持的页面类型列表（用于各页面安全配置）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "text": "所有页面",
      "code": "all"
    },
    {
      "text": "商品详情页",
      "code": "product"
    },
    {
      "text": "购物车",
      "code": "cart"
    },
    {
      "text": "结账",
      "code": "checkout"
    },
    {
      "text": "登录，注册",
      "code": "account"
    }
  ],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 页面类型列表 |
| `data[].text` | string | 页面类型名称 |
| `data[].code` | string | 页面类型 code（保存配置时使用）：all 所有页面，product 商品详情页，cart 购物车，checkout 结账，account 登录注册 |
| `message` | string | 提示信息 |

## 注意

1. `code` 值为保存网站安全配置时 `page_type` 字段的取值。
2. 各页面安全配置列表见 [网站安全-列表](./site-secure-list.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/get-site-secure-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

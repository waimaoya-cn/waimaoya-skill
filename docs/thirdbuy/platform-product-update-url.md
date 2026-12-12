# 电商平台导流-平台-更新商品跳转链接

> 路径：`POST /api/skill/addons-thirdbuy/update-product-redirect-url`
> 更新平台商品记录的商品跳转链接（用户点击平台按钮后跳转到的第三方平台链接）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 平台商品记录 ID（[电商平台导流-平台-商品列表](./platform-product-list.md) 返回的 list[].id） |
| `redirect_url` | string | 是 | 商品跳转链接，如 `https://www.ebay.com/` |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为平台商品记录 ID（不是商品 ID），可通过 [电商平台导流-平台-商品列表](./platform-product-list.md) 获取。
2. 跳转链接为第三方平台的完整 URL，用户点击平台按钮后将跳转到该链接对应的第三方平台页面。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/update-product-redirect-url' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 268,
  "redirect_url": "https://www.ebay.com/"
}'
```

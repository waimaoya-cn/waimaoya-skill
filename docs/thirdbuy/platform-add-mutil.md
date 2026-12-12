# 电商平台导流-添加多个平台

> 路径：`POST /api/skill/addons-thirdbuy/add-platforms`
> 批量添加平台。添加后的平台，可以在前台商城商品详情页进行显示。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `platform_types` | array | 是 | 平台类型简码数组，如 `["jd", "tmall"]`，从 [电商平台导流-平台类型-下拉条列表](./platform-types.md) 获取 |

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
1. `platform_types` 的平台类型简码可通过 [电商平台导流-平台类型-下拉条列表](./platform-types.md) 获取（返回对象的 key 即平台简码）。
2. 添加后的平台出现在 [电商平台导流-平台-列表](./platform-list.md) 中，可进一步配置优惠券文案、关联商品等。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/add-platforms' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "platform_types": ["jd", "tmall"]
}'
```

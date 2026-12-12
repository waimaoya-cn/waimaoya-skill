# 刷新系统缓存

> 路径：`GET /api/skill/base/reflush-shop-cache`
> 此接口用于刷新店铺缓存，包含系统缓存和 Cloudflare 缓存，是对店铺整体的缓存刷新

## 请求参数

无需传参。 ---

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
| `data` | array | 返回数据，目前为空数组 |

## 注意
1. GET 请求，无需传参
2. 调用后触发店铺缓存刷新（**一次调用同时刷新系统缓存与 Cloudflare 缓存，含 CDN 页面缓存**）
3. **模版发布（publish-theme）后必须执行本接口**

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base/reflush-shop-cache' \
--header 'skill-access-token: {your-skill-access-token}'
```

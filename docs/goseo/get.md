# Google Seo结构化数据-获取

> 路径：`GET /api/skill/addons-goseo/get`
> 获取 Google SEO 结构化数据配置，用于优化网站在 Google 搜索结果中的展示效果。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "logo_status": 1,
        "sitelinks_search_box": 1,
        "product_review": 2
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Object | 返回数据 |
| `data.logo_status` | int | Logo 徽标：`1` 开启，`2` 关闭。指定 Google 搜索在结果和知识面板中使用哪张图片作为组织的徽标 |
| `data.sitelinks_search_box` | int | 网站链接搜索框：`1` 开启，`2` 关闭。启用后让用户更好地了解您的独立站结构 |
| `data.product_review` | int | 商品信息：`1` 开启，`2` 关闭。在 Google 搜索结果中更好地展示商品信息和评论评星 |

## 注意

1. 配对接口：[Google Seo结构化数据-保存](./set.md)；使用流程：先通过本接口获取当前配置 → 修改 → 调用 Set 接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-goseo/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

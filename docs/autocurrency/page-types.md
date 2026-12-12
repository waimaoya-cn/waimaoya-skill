# 访客国家货币弹窗-页面类型

> 路径：`GET /api/skill/addons-autocurrency/get-page-types`
> 获取访客国家货币弹窗的触发页面类型列表，供保存配置时 `target_page_value` 字段使用。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "page_types": [
      {
        "text": "首页",
        "code": "home"
      },
      {
        "text": "商品专辑页",
        "code": "collection"
      },
      {
        "text": "搜索页面",
        "code": "search"
      },
      {
        "text": "商品详情页",
        "code": "product"
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 页面类型数据 |
| `data.page_types` | array | 页面类型数组 |
| `data.page_types[].text` | string | 页面类型显示名称 |
| `data.page_types[].code` | string | 页面类型 code，保存配置时 `target_page_value` 使用该值 |
| `message` | string | 提示信息 |

### 页面类型对照表

| code | text | 说明 |
|------|------|------|
| home | 首页 | 商城首页 |
| collection | 商品专辑页 | 商品专辑/分类页面 |
| search | 搜索页面 | 商品搜索页面 |
| product | 商品详情页 | 商品详情页面 |

## 注意

1. 返回的 `code` 用于 [访客国家货币弹窗-保存配置](./set.md) 的 `target_page_value` 字段（数组格式，可多选）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-autocurrency/get-page-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# 得到模版layout布局列表

> 路径：`POST /api/skill/base/get-template-types`
> 此接口用于**获取指定页面类型下新架构模板支持的布局样式列表**。类似于 Shopify 的模板功能：在模板装修中为某页面类型创建多个 layout，发布模板后，在对应页面的编辑界面即可选用其中一个 layout。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `page_type` | string | 是 | 页面类型 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "template_types": [
            "product",
            "product.custom-layout-1",
            "product.custom-layout-2",
            "product.custom-layout-3",
            "product.custom-layout-4",
            "product.custom-layout-5",
            "product.full-width-slider",
            "product.grid-1-column",
            "product.grid-2-columns",
            "product.grid-mix-columns"
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.template_types` | array | 该页面类型下可用的模板布局样式列表 |

### page_type 可选值

`page_type` 取值参考 [页面类型列表](./page_types.md) 接口返回的页面类型 `code`，常用取值如下：

| 取值 | 说明 |
|------|------|
| `product` | 商品详情页 |
| `collection` | 专辑列表页 |
| `page` | 自定义页面 |
| `blog_collection` | 博客列表页 |
| `blog_article` | 博客文章详情页 |
| `home` | 首页 |
| `search` | 搜索页面 |
| `contacts` | 联系我们页面 |

## 注意
1. `page_type` 为必填，取值参考 [页面类型列表](./page_types.md) 接口返回的 `code`，不限于上表所列；传不存在的类型时返回空列表
2. 返回的 `template_types` 即为编辑页面中可选用的 layout 值

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base/get-template-types?page_type=product' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

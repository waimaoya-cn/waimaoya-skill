# 自定义页面-列表

> 路径：`POST /api/skill/page/list`
> 此接口为**查询**接口，用于获取自定义页面列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 第几页，不填写则默认第 1 页 |
| `pageSize` | int | 否 | 每页的数据个数，不填写则使用系统默认值 |
| `title` | string | 否 | 通过页面标题进行模糊搜索 |
| `created_at_begin` | string | 否 | 创建时间过滤区间下限，格式：`2016-01-01 00:00:00` |
| `created_at_end` | string | 否 | 创建时间过滤区间上限，格式：`2016-01-01 00:00:00` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 385,
                "shop_id": 15,
                "handle": "112233",
                "is_title_show": 1,
                "title": "112233",
                "meta_title": "112233",
                "meta_keywords": "",
                "meta_description": "RECOMMEND PRODUCTS. EARN COMMISSIONS...",
                "template_type": "page.faqs",
                "created_at": "2026-05-08 11:32:14",
                "updated_at": "2026-05-11 16:03:05"
            }
        ],
        "total": 74,
        "pageSize": 20,
        "totalPage": 4
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |
| `total` | int | 页面总数 |
| `pageSize` | int | 每页的数据个数 |
| `totalPage` | int | 总页数 |
| `list` | array | 页面列表 |
| `id` | int | 页面 ID |
| `shop_id` | int | 店铺 ID |
| `handle` | string | 页面 URL handle |
| `is_title_show` | int | 前台商城是否显示标题。`1` 显示标题，`2` 不显示标题 |
| `title` | string | 页面标题 |
| `meta_title` | string | SEO 标题 |
| `meta_keywords` | string | SEO 关键字 |
| `meta_description` | string | SEO 描述 |
| `template_type` | string | Mirox 模板布局样式（如 `page.about-us`、`page.faqs`、`page.company`、`page.find-a-store`） |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意
1. 所有请求参数均为选填
2. `created_at_begin` 和 `created_at_end` 需同时提交才生效；单独提交其中一个时时间过滤不生效（返回全部页面）
3. 时间格式必须为 `YYYY-MM-DD HH:mm:ss`
4. `template_type` 为空表示使用默认模板布局

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/page/list?pageNum=1&pageSize=20&title=about&created_at_begin=2025-01-01 00:00:00&created_at_end=2026-12-31 23:59:59' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

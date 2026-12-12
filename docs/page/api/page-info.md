# 自定义页面-详情

> 路径：`POST /api/skill/page/info`
> 此接口为**查询**接口，用于获取指定自定义页面的详细信息

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 页面 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 343,
        "shop_id": 15,
        "handle": "about-us-i0fjsmw3",
        "theme_identity": "none",
        "is_title_show": 1,
        "title": "About us",
        "body_html": "<img style=\"max-width: 100%;padding:15px;\" src=\"...\" />Welcome to our online store...",
        "meta_title": "About us",
        "meta_keywords": "",
        "meta_description": "Welcome to our online store...",
        "meta_is_edit": 1,
        "translate_type": 3,
        "created_at": "2025-04-08 09:34:18",
        "updated_at": "2025-06-24 23:32:52",
        "remote_id": "",
        "description_json_status": 2,
        "description_json": [],
        "diy_css": "",
        "template_type": "page.about-us"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 页面 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.handle` | string | 页面 URL handle |
| `data.theme_identity` | string | 主题标识 |
| `data.is_title_show` | int | 前台商城是否显示标题。`1` 显示标题，`2` 不显示标题 |
| `data.title` | string | 页面标题 |
| `data.body_html` | string | 页面正文内容（HTML） |
| `data.meta_title` | string | SEO 标题 |
| `data.meta_keywords` | string | SEO 关键字 |
| `data.meta_description` | string | SEO 描述 |
| `data.meta_is_edit` | int | SEO 是否独立编辑。`1` 未独立编辑，`2` 独立编辑（由系统根据 `meta_title`、`meta_description` 是否同时提交自动计算） |
| `data.translate_type` | int | 翻译方式。`1` 强制翻译，`2` 只翻译多语言为空的部分，`3` 不翻译 |
| `data.template_type` | string | Mirox 模板布局样式（如 `page.about-us`、`page.faqs`、`page.company`、`page.find-a-store`） |
| `data.description_json_status` | int | description_json 状态 |
| `data.description_json` | array | JSON 描述对象 |
| `data.diy_css` | string | 自定义 CSS 样式 |
| `data.remote_id` | string | 远程 ID |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `id` 为必填参数，缺省时返回错误码 `100304001`（page id is empty）。
2. 页面不存在或已被删除时，接口仍返回 `code=200`，但 `data` 为 `null`。
3. 更新页面（全量更新）前，建议先通过本接口获取完整数据，在此基础上修改后调用 [自定义页面-更新](./page-update.md) 整体提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/page/info?id=343' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

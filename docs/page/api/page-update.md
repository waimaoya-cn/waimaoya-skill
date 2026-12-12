# 自定义页面-更新

> 路径：`POST /api/skill/page/update`
> 此接口用于**更新自定义页面**，属于全量更新，需要传入全部属性

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 页面 ID |
| `title` | string | 是 | 页面标题 |
| `body_html` | string | 否 | 页面正文内容（HTML） |
| `handle` | string | 否 | 页面 URL handle，不传时系统按 `title` 重新生成；与已有 handle 冲突会自动追加随机后缀 |
| `is_title_show` | int | 否 | 前台商城是否显示标题。`1` 显示标题，`2` 不显示标题 |
| `meta_title` | string | 否 | SEO 标题。非独立编辑模式下从 `title` 取值即可 |
| `meta_keywords` | string | 否 | SEO 关键字 |
| `meta_description` | string | 否 | SEO 描述。非独立编辑模式下从 `body_html` 取值即可 |
| `meta_is_edit` | int | 否 | SEO 是否独立编辑。`1` 未独立编辑，`2` 独立编辑；提交值会被忽略，由系统根据 `meta_title`、`meta_description` 是否同时提交自动计算 |
| `translate_type` | int | 否 | 翻译方式。`1` 强制翻译，`2` 只翻译多语言为空的部分，`3` 不翻译 |
| `template_type` | string | 否 | Mirox 模板布局样式（通过 `get-template-types` 接口获取可选值） |
| `theme_identity` | string | 否 | 主题标识 |
| `description_json` | array | 否 | JSON 描述对象 |
| `description_json_status` | int | 否 | description_json 状态 |
| `diy_css` | string | 否 | 自定义 CSS 样式 |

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
        "body_html": "<img src=\"...\" />Welcome to our online store...",
        "meta_title": "About us",
        "meta_keywords": "",
        "meta_description": "Welcome to our online store...",
        "meta_is_edit": 1,
        "translate_type": 3,
        "created_at": "2025-04-08 09:34:18",
        "updated_at": "2025-06-24 23:32:52",
        "remote_id": "",
        "description_json_status": 2,
        "description_json": "",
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
| `data.is_title_show` | int | 前台商城是否显示标题。`1` 显示，`2` 不显示 |
| `data.title` | string | 页面标题 |
| `data.body_html` | string | 页面正文内容（HTML） |
| `data.meta_title` | string | SEO 标题 |
| `data.meta_keywords` | string | SEO 关键字 |
| `data.meta_description` | string | SEO 描述 |
| `data.meta_is_edit` | int | SEO 是否独立编辑。`1` 未独立编辑，`2` 独立编辑 |
| `data.translate_type` | int | 翻译方式 |
| `data.template_type` | string | Mirox 模板布局样式 |
| `data.description_json_status` | int | description_json 状态 |
| `data.description_json` | array | JSON 描述对象（为空时返回空字符串） |
| `data.diy_css` | string | 自定义 CSS 样式 |
| `data.remote_id` | string | 远程 ID |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `id` 和 `title` 为必填
2. 此接口为**全量更新**，需要传入页面的全部属性
3. `template_type` 的可选值可通过 `get-template-types` 接口获取（`page_type=page`）
4. 未提交的字段会被重置为默认值（如 `body_html` 清空、`meta_title`/`meta_description` 清空、`handle` 按 `title` 重新生成），更新前请先通过 [自定义页面-详情](./page-info.md) 获取完整数据，修改后整体提交
5. `meta_is_edit` 由系统自动计算：`meta_title` 与 `meta_description` 同时非空时为 `2`（独立编辑），否则为 `1`（未独立编辑），提交值无效
6. 返回结果中的 `shop_id` 由后端自动获取，无需提交

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/page/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 343,
    "title": "About us",
    "handle": "about-us-i0fjsmw3",
    "is_title_show": 1,
    "body_html": "<img src=\"...\" />Welcome to our online store...",
    "meta_is_edit": 1,
    "meta_title": "About us",
    "meta_keywords": "",
    "meta_description": "Welcome to our online store...",
    "translate_type": 3,
    "template_type": "page.about-us",
    "theme_identity": "none",
    "description_json": [],
    "description_json_status": 2,
    "diy_css": ""
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 全量更新。建议先 [get info](./page-info.md) 再改。比创建多 `id` 必填。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `template_type` | string | 否 | 模板布局。⚠️ **用户未指定时传空字符串 `""`**。若指定了值，必须先通过 [获取模板布局列表](../../shop-info/template_types.md) `?page_type=page` 校验其值是否在 `template_types` 数组中，不存在则传 `""` |
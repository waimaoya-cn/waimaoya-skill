# Product Collection Info API 文档

> 路径：`GET /api/skill/product-collection/info`
> 此接口为**查询**接口，用于获取指定专辑的详细信息

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 专辑 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 363,
        "shop_id": 15,
        "type": 1,
        "handle": "sea-sand-dress",
        "title": "Sea Sand Dress",
        "body_html": "<p>Discover our Sea Sand Dress collection...</p>",
        "meta_is_edit": 2,
        "meta_title": "Sea Sand Dress - Beach Dresses & Summer Resort Wear",
        "meta_keywords": "sea sand dress, beach dress, summer dress",
        "meta_description": "Shop the Sea Sand Dress collection...",
        "image": "/category/15/image/2026/05/11/e1d10f74dbff13c7ae596a008bc5f876.jpg",
        "width": 0,
        "height": 0,
        "ratio": "0.00",
        "image_h5": "/category/15/image/2026/05/11/f5421ec4d394443bff4312de9c82817f.jpg",
        "width_h5": 0,
        "height_h5": 0,
        "ratio_h5": "0.00",
        "sort_order": 0,
        "automated_rules": [],
        "automated_type": 0,
        "created_at": "2026-05-11 12:12:20",
        "updated_at": "2026-05-11 13:23:36",
        "translate_type": 3,
        "remote_id": "",
        "custom_url_info": [],
        "template_type": ""
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 专辑 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.type` | int | 专辑类型。`1` 手动专辑，`2` 自动专辑 |
| `data.title` | string | 专辑标题 |
| `data.handle` | string | 专辑 URL handle |
| `data.body_html` | string | 专辑描述（HTML） |
| `data.meta_title` | string | SEO 标题 |
| `data.meta_keywords` | string | SEO 关键字 |
| `data.meta_description` | string | SEO 描述 |
| `data.meta_is_edit` | int | SEO 是否独立编辑。`1` 独立编辑，`2` 未独立编辑 |
| `data.image` | string | PC 端专辑图片 URL |
| `data.width` | int | PC 图片宽度 |
| `data.height` | int | PC 图片高度 |
| `data.ratio` | string | PC 图片宽高比 |
| `data.image_h5` | string | 手机端专辑图片 URL |
| `data.width_h5` | int | 手机端图片宽度 |
| `data.height_h5` | int | 手机端图片高度 |
| `data.ratio_h5` | string | 手机端图片宽高比 |
| `data.sort_order` | int | 排序值 |
| `data.automated_type` | int | 自动专辑匹配逻辑。`1` 满足全部条件，`2` 满足任一条件 |
| `data.automated_rules` | Array[Object] | 自动专辑规则数组 |
| `data.translate_type` | int | 翻译方式。`1` 强制翻译，`2` 只翻译多语言为空的部分，`3` 不翻译 |
| `data.template_type` | string | 模板布局样式 |
| `data.remote_id` | string | 远程 ID |
| `data.custom_url_info` | Array | 自定义 URL 信息 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意

1. 本接口返回的 `data` 结构，与 [专辑-更新](./update.md) 的请求体结构一致，可在此基础上修改后提交更新。
2. `automated_rules` 与 `automated_type` 仅自动专辑（`type=2`）时有效；手动专辑为空。
3. 返回字段中 `meta_is_edit`：`1` 表示 SEO 独立编辑，`2` 表示未独立编辑（SEO 取自 title/body_html）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product-collection/info?id=363' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

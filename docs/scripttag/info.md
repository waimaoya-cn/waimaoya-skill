# 自定义代码-详细

> 路径：`GET /api/skill/addons-scripttag/info`
> 根据自定义代码 ID 获取单个自定义代码的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 自定义代码 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 2,
    "shop_id": 15,
    "status": 2,
    "title": "https://clarity.microsoft.com/",
    "script": "<script type=\"text/javascript\">\n (function(c,l,a,r,i,t,y){\n c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};\n t=l.createElement(r);t.async=1;t.src=\"https://www.clarity.ms/tag/\"+i;\n y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);\n })(window, document, \"clarity\", \"script\", \"omilh03rmx\");\n</script>",
    "target_page_type": 1,
    "target_page_value": "",
    "position": 2,
    "created_at": "2022-08-03 16:22:40",
    "updated_at": "2024-10-22 16:05:44"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 自定义代码详情 |
| `data.id` | int | 自定义代码 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.title` | string | 代码名称 |
| `data.script` | string | js 代码部分（保存时需外层加上 `<script>` 标签） |
| `data.target_page_type` | int | 触发页面类型：1全部页面，2指定页面 |
| `data.target_page_value` | string | 指定页面类型：target_page_type=2 时为 JSON 字符串（如 `"[\"home\",\"cart\"]"`），target_page_type=1 时为空字符串 `""`。页面类型值通过 [页面类型列表](../shop-info/page_types.md) 获取 |
| `data.position` | int | 代码位置：1顶部，2底部 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的自定义代码 ID，可通过 [自定义代码-列表](./list.md) 获取。
2. 详细接口返回的数据结构可作为 [自定义代码-保存](./save.md) 请求体的参考。
3. **错误码**：`id` 为空时返回 `102500001`（scriptTag id is empty）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-scripttag/info?id=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

## 补充说明（实测/建议）
1. ⚠️ `target_page_value` 返回**字符串**：type=2 时为 JSON 串（如 `["home","cart"]`），type=1 时为空串（与 [list](./list.md) 的数组格式不同）。
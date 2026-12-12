# 自定义代码-保存

> 路径：`POST /api/skill/addons-scripttag/save`
> 新增或更新自定义代码。携带 `id` 为更新已有代码，不带 `id` 为新增代码。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 自定义代码 ID，**更新时必传**，新增时无需传递 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `title` | string | 是 | 代码名称 |
| `script` | string | 是 | js 代码部分，需要外层加上 `<script>` 标签 |
| `target_page_type` | int | 是 | 触发页面类型：1全部页面，2指定页面 |
| `target_page_value` | array | 条件必填 | 指定页面类型数组（target_page_type=2 时填写，如 `["home","cart"]`；target_page_type=1 时传空数组），通过 [页面类型列表](../shop-info/page_types.md) 获取 |
| `position` | int | 是 | 代码位置：1顶部，2底部 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 13,
    "shop_id": 15,
    "status": 1,
    "title": "自定义代码名称",
    "script": "<script>alert('hello');</script>",
    "target_page_type": 2,
    "target_page_value": [
      "home",
      "cart"
    ],
    "position": 1,
    "created_at": "2026-08-08 11:19:00",
    "updated_at": "2026-08-08 11:19:00"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的自定义代码完整数据 |
| `data.id` | int | 自定义代码 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [自定义代码-详细](./info.md) 的 data 字段一致。

## 注意
1. `script` 为 js 代码部分，需要外层加上 `<script>` 标签（如 `<script>...</script>`）；html 代码（如 div、iframe）也可以直接填写。
2. `target_page_type=2`（指定页面）时，`target_page_value` 必填，页面类型值通过 [页面类型列表](../shop-info/page_types.md) 获取（如 collection、home、cart、blog_collection、list-collections 等）。
3. 更新时建议先通过 [自定义代码-详细](./info.md) 获取代码完整数据，在此基础上修改后提交。
4. `shop_id` 为返回字段，无需提交（后端自动获取）。
5. **错误码**：保存失败时返回 `102500002`（scriptTag save fail）。
6. **必填与枚举说明**：接口不校验必填字段，`title`、`script`、`target_page_value` 缺省时也能保存成功（建议按上表完整提交）；`status` 传非 1/2 值、`position` 传非 1/2 值、`target_page_type` 传非 1/2 值时会被纠正为默认值 1。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-scripttag/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "title": "自定义代码名称",
  "script": "<script>alert('hello');</script>",
  "target_page_type": 2,
  "target_page_value": [
    "home",
    "cart"
  ],
  "position": 1
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [自定义代码-详细](./info.md) 获取代码完整数据，在此基础上修改后提交。
2. **必填与枚举说明**：接口不校验必填字段，`title`、`script`、`target_page_value` 缺省时也能保存成功（建议按上表完整提交）；`status` 传非 1/2 值、`position` 传非 1/2 值、`target_page_type` 传非 1/2 值时会被纠正为默认值 1。
3. **⚠️ 必须全量提交（实测）**：官方称"必填不校验"，但缺 title/script/target_page_value 等字段时服务端返回 500（Integrity constraint violation，非 JSON 错误码）且**不保存**；部分更新（仅 id+部分字段）同样如此。请始终按上表完整提交。
4. **非法枚举被纠正（实测）**：status/position/target_page_type 传非 1/2 值会被纠正为默认 1（如 status=3 保存后为 1）。
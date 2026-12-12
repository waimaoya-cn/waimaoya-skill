# 商品评论汇总-评论菜单-保存

> 路径：`POST /api/skill/addons-prodreview/save`
> 新增或更新评论菜单。携带 `id` 为更新已有菜单，不带 `id` 为新增菜单。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 评论菜单 ID，**更新时必传**，新增时无需传递 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `title` | object | 是 | 菜单名称，多语言字段 |
| `collection_ids` | array | 是 | 专辑 id 数组，通过 [商品专辑-列表](../collections/list.md) 获取 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title.name` | string | 是 | 菜单名称默认语言内容 |
| `title.lang_params` | object | 否 | 多语言参数 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 18,
    "shop_id": 15,
    "title": {
      "name": " ACCESSORIES & SHOES",
      "lang_params": {
        "cn": " ACCESSORIES & SHOES 中文"
      }
    },
    "status": 1,
    "collection_ids": [
      155
    ],
    "created_at": "2024-10-28 15:04:26",
    "updated_at": "2024-10-30 15:01:11"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的评论菜单完整数据 |
| `data.id` | int | 评论菜单 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [商品评论汇总-评论菜单-详情](./info.md) 的 data 字段一致。

## 注意
1. `title` 为多语言字段，语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. `collection_ids` 为专辑 id 数组，专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
3. 更新时建议先通过 [商品评论汇总-评论菜单-详情](./info.md) 获取菜单完整数据，在此基础上修改后提交。
4. **校验说明**：`status` 必须为 1/2；`title` 必须为非空数组；`collection_ids` 必须为非空数组（否则保存失败，返回 `108002002` prodview update fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodreview/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 18,
  "status": 1,
  "collection_ids": [155],
  "title": {
    "name": " ACCESSORIES & SHOES",
    "lang_params": {
      "cn": " ACCESSORIES & SHOES 中文"
    }
  }
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [商品评论汇总-评论菜单-详情](./info.md) 获取菜单完整数据，在此基础上修改后提交。
2. **校验严格（实测）**：`collection_ids` 空数组 → `108002002`（collection_ids must be array）；`status` 缺省或非法（非1/2）→ `108002002`（status error）；title.name 非空。
3. **更新必须携带 status（实测）**：仅 id+title 部分更新会报 `108002002`（status error）且不生效；更新时先 [info](./info.md) 获取完整数据再整体提交。
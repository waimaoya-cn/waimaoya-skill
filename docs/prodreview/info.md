# 商品评论汇总-评论菜单-详情

> 路径：`GET /api/skill/addons-prodreview/info`
> 根据评论菜单 ID 获取单个评论菜单的详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 评论菜单 ID |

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
| `data` | object | 评论菜单详情 |
| `data.id` | int | 评论菜单 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | object | 菜单名称，多语言字段 |
| `data.title.name` | string | 菜单名称默认语言内容 |
| `data.title.lang_params` | object | 多语言参数 |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.collection_ids` | array | 关联的专辑 id 数组 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的评论菜单 ID，可通过 [商品评论汇总-评论菜单-列表](./list.md) 获取。
2. 详细接口返回的数据结构可作为 [商品评论汇总-评论菜单-保存](./save.md) 请求体的参考。
3. **错误码**：`id` 为空时返回 `108002003`（prodview id empty）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodreview/info?id=18' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

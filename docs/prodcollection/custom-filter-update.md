# 商品专辑列表-自定义专辑过滤-更新

> 路径：`POST /api/skill/addons-prodcollection/update`
> 更新一条「自定义专辑过滤」数据，更新时要传入 `id` 指定要改哪条记录，其他参数与创建接口一致

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 记录 ID，从 [自定义专辑过滤-列表](./custom-filter-list.md) 获取。创建不需要，更新必填 |
| `collection_id` | int | 是 | 专辑 ID，通过 [商品专辑-列表](../collections/list.md) 获取 |
| `position` | int | 是 | 排序 |
| `is_custom_name` | int | 是 | 是否使用自定义专辑名称（前台商城展示专辑列表时显示的专辑名称）：`1` 是，`2` 否 |
| `custom_name` | Object | 条件 | 自定义专辑名称，支持多语言，前台商城展示专辑列表时显示的专辑名称。当 `is_custom_name` 值为 `1` 时有效且**必填**；当 `is_custom_name` 值为 `2` 时不需要填写 |
| `name` | String | 否 | 默认语言下的文字内容 |
### custom_name 多语言文字结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | String | 默认语言下的文字内容 |
| `lang_params` | Object | 各语言的翻译文字。key 是语言代码（如 `cn`、`en`），value 是对应语言的文字 |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 26,
        "shop_id": 15,
        "collection_id": 237,
        "position": 1,
        "is_custom_name": 1,
        "custom_name": {
            "name": "33333",
            "lang_params": {
                "cn": "4343",
                "en": "4323"
            }
        },
        "created_at": "2025-12-18 09:35:58",
        "updated_at": "2026-08-02 14:05:40"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 更新后的记录 ID |
| `data` | Object | 更新成功后返回的完整数据（含 `shop_id`、`collection_id`、`position`、`is_custom_name`、`custom_name`、`created_at`、`updated_at`） |

## 注意
1. **更新必须传 `id`**：从 [自定义专辑过滤-列表](./custom-filter-list.md) 获取。
2. 报错示例：
```json
{
    "code": 107802002,
    "data": [],
    "message": "procollection update fail | collection id is exist"
}
```
2. **collection_id 唯一**：同一个专辑 ID（`collection_id`）**不可以出现在 2 条自定义专辑过滤中**，否则将报错：
3. `collection_id` 通过 [商品专辑-列表](../collections/list.md) 获取。
4. 更新前建议先调用 [自定义专辑过滤-详细](./custom-filter-info.md) 接口获取该条数据，在此基础上修改字段后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodcollection/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id":26,"collection_id":237,"position":1,"is_custom_name":1,"custom_name":{"name":"33333","lang_params":{"cn":"4343","en":"4323"}}}'
```

# 商品专辑列表-专辑列表页-更新

> 路径：`POST /api/skill/addons-prodcollection/page-update`
> 更新「专辑列表页」中的一条数据，更新时要传入 `id` 指定要改哪条记录，其他参数与创建接口一致

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 记录 ID，从 [专辑列表页-列表](./collections-list.md) 获取。创建不需要，更新必填 |
| `collection_id` | int | 是 | 商品专辑 ID |
| `position` | int | 是 | 排序 |
| `image` | String | 否 | 封面图（选填） |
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
        "id": 4,
        "shop_id": 15,
        "collection_id": 195,
        "position": 1,
        "image": "https://cbu01.alicdn.com/img/ibank/O1CN01TyGplJ1HRNcgtgVxC_!!2217781680754-0-cib.jpg",
        "is_custom_name": 2,
        "custom_name": {
            "name": "",
            "lang_params": []
        },
        "created_at": "2024-10-30 07:39:03",
        "updated_at": "2024-10-30 07:39:03"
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
| `data` | Object | 更新成功后返回的完整数据（含 `shop_id`、`collection_id`、`position`、`image`、`is_custom_name`、`custom_name`、`created_at`、`updated_at`） |

## 注意
1. **更新必须传 `id`**：从 [专辑列表页-列表](./collections-list.md) 获取。
2. 报错示例：
```json
{
    "code": 107802002,
    "data": [],
    "message": "procollection update fail | collection id is exist"
}
```
2. **collection_id 唯一**：同一个专辑 ID（`collection_id`）**不可以出现在 2 条专辑列表页数据中**，否则将报错：
3. `image` 封面图如果不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回值 `api_base_url` 拼接得到图片的完整 url；想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md)。
4. 更新前建议先调用 [专辑列表页-详细](./collections-info.md) 接口获取该条数据，在此基础上修改字段后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodcollection/page-update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 4,
    "collection_id": 195,
    "position": 1,
    "is_custom_name": 2,
    "image": "https://cbu01.alicdn.com/img/ibank/O1CN01TyGplJ1HRNcgtgVxC_!!2217781680754-0-cib.jpg",
    "custom_name": {
        "name": "",
        "lang_params": []
    }
}'
```

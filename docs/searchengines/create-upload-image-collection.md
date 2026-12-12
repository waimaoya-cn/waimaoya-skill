# 搜索引擎-商品图搜索表-创建

> 路径：`POST /api/skill/addons-searchengines/create-upload-image-collection`
> 创建**商品图搜索表**（typesense collection）。前台商城搜索栏，如果想要支持图片搜索（上传图片通过图片相似度搜索商品），需要创建图搜索表。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，创建成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 商品图搜索表名称为 `COLLECTION_NAME_FROM_LIST`（全店铺一张），字段包含 image_base64、embedding（512 维向量）、image_type、created_at（详见 [搜索引擎-商品搜索表-列表](./list-collections.md) 的"字段类型速查表"）。
2. 图片搜索使用 ts/clip-vit-b-p32 模型生成图片向量（512 维，cosine 距离）。
3. 创建后可通过 [搜索引擎-数据同步](./add-sync-task.md) 同步商品图片数据。
4. 前台图片搜索开关（image_vector_search_status）在 [搜索引擎-保存配置](./set.md) 中配置。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/create-upload-image-collection' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# 搜索引擎-数据同步

> 路径：`POST /api/skill/addons-searchengines/add-sync-task`
> 通过 task 脚本，将 mysql 的商品数据**批量同步到 typesense**。同步过程中需要下载图片、生成图片 base64 编码（用于图片搜索），且每个语言对应单独的搜索表，因此语言越多同步次数越多，过程比较慢。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `product_type` | int | 是 | 选择同步商品：1全部商品，2商品专辑，3指定商品 |
| `product_value` | array | 是 | 同步商品值：当 product_type 为 1，则为空数组；当 product_type 为 2，则为商品专辑 id 数组；当 product_type 为 3，则为商品 id 数组 |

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
| `data` | array | 返回数据，任务创建成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. `product_type` 选择同步商品范围：1全部商品、2商品专辑、3指定商品。
2. `product_value` 与 `product_type` 联动：1 时为空数组，2 时为专辑 id 数组，3 时为商品 id 数组。
3. **同步过程中不要编辑商品数据**，同步完成后再编辑商品数据。
4. 同步是 task 脚本异步执行，过程中需要下载图片、生成图片 base64 编码（用于图片搜索），且每个语言对应单独的搜索表，语言越多同步次数越多，过程比较慢。同步过程中可在搜索表中查看商品条数。
5. 接口不校验 `product_type` 的取值范围，请严格按 `1`/`2`/`3` 传值。创建的任务为 `status=1`（等待执行），可通过 [系统任务-终止](../task/end-task.md) 接口取消未开始的任务。
6. 同步的字段受 [搜索引擎-保存高级配置](./advance-set.md) 控制（开启的字段才同步）。
7. 同步完成后，可通过 [搜索引擎-搜索表数据-列表](./get-collection-data-list.md) 查看同步结果。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/add-sync-task' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "product_type": 3,
  "product_value": [7148, 7147]
}'
```

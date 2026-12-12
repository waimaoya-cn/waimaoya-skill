# 商品说明文件下载-删除

> 路径：`POST /api/skill/addons-proddlfile/delete`
> 删除「商品说明文件下载」。支持一次删除多个（传 id 数组）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array | 是 | 要删除的下载文件 id 数组，id 通过 [商品说明文件下载-列表](./list.md) 获取 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 删除成功时返回空数组 `[]` |

## 注意
1. `ids`：下载文件 id 数组，id 通过 [商品说明文件下载-列表](./list.md) 获取。
2. 删除下载文件后，它与商品的关联关系（见 [商品说明文件下载-商品列表](./product-list.md)）会一并解除。
3. `ids` 缺失或非数组时返回错误码 `104901005`（collection ids empty or not array）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-proddlfile/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [13]
}'
```

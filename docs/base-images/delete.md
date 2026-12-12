# 图片-删除图片

> 路径：`POST /api/skill/base-image/delete-images`
> 此接口用于批量删除图片库中的图片

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `image_ids` | array | 是 | 要删除的图片 ID 数组，支持批量删除 |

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 返回数据，目前为空数组 |

## 注意
1. `image_ids` 为必填，支持传入多个图片 ID 进行批量删除
2. 如果某个图片 ID 不存在，接口可能返回 `code: 100403003`，`message: "图片不存在"`

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base-image/delete-images' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "image_ids": [46564, 46563, 46562, 46555, 46550]
}'
```

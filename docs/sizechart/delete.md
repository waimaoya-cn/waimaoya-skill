# 尺码表-删除

> 路径：`POST /api/skill/addons-sizechart/delete`
> 删除「尺码表」插件的尺码表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array | 是 | 尺码表 id 数组，如 `[23]` |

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
1. `ids`：尺码表 id 数组，支持一次删除多个尺码表。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-sizechart/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [23]
}'
```

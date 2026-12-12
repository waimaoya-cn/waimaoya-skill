# 尺码表-更改状态

> 路径：`POST /api/skill/addons-sizechart/change-status`
> 更改「尺码表」插件的尺码表状态（开启/关闭）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 尺码表数据 id，从 [尺码表-列表](./list.md) 获取 |
| `status` | int | 是 | 尺码表状态，`1` 开启，`2` 关闭 |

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
| `data` | Array | 更改成功时返回空数组 `[]` |

## 注意
1. `id`：尺码表数据 id，从 [尺码表-列表](./list.md) 获取。
2. `status`：尺码表状态，`1` 开启，`2` 关闭。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-sizechart/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 23,
    "status": 2
}'
```

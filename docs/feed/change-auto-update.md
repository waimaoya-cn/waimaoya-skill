# 更改feed自动更新状态

> 路径：`POST /api/skill/feed/change-auto-update-status`
> 开启/关闭指定 feed 的自动更新状态（自动更新为每天一次）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | feed ID |
| `auto_update` | int | 是 | 自动更新：1开启（每天一次），2关闭 |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为 feed ID，可通过 [google feed-列表](../google/feed-list.md) 获取。
2. `auto_update=1` 开启自动更新后，系统每天自动重新生成 feed 文件，无需手动操作。
3. 关闭自动更新后（`auto_update=2`），如需更新 feed 文件，可手动调用 [生成feed](./generate.md) 接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/feed/change-auto-update-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 225,
  "auto_update": 2
}'
```

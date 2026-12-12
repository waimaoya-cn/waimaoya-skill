# 专辑商品广告-更改状态

> 路径：`POST /api/skill/addons-colladvertise/change-status`
> 开启或关闭一条专辑商品广告。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 广告 ID |
| `status` | int | 是 | 状态，1开启，2关闭 |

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
| `data` | array | 返回数据，更改成功后为空数组 |
| `message` | string | 提示信息 |

## 注意
1. `status` 为 1 代表开启，2 代表关闭。
2. 关闭后，前台商城对应专辑页面将不再显示该广告。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-colladvertise/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 2,
  "id": 9
}'
```

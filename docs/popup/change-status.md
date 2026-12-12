# 弹窗公告-更改状态

> 路径：`POST /api/skill/addons-popup/change-status`
> 开启或关闭弹窗公告。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 弹窗公告 ID |
| `status` | int | 是 | 状态：1开启，2关闭 |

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
| `data` | array | 空数组，操作成功 |
| `message` | string | 提示信息 |

## 注意
1. `id` 和 `status` 均为必填参数。
2. `status` 为 1 时开启弹窗公告，为 2 时关闭弹窗公告。关闭后前台商城将不再展示该弹窗。
3. **错误码**：操作失败时返回 `105001005`（popup change status fail，如弹窗不存在或 status 非 1/2）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-popup/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 88, "status": 1}'
```

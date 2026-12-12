# 弹窗公告-复制

> 路径：`POST /api/skill/addons-popup/copy`
> 复制弹窗公告，生成一个新的弹窗公告副本（含相同的样式、触发条件、顾客范围等配置）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 弹窗公告 ID |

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
| `data` | array | 空数组，复制成功 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为必填参数，传入要复制的弹窗公告 ID。
2. 复制成功后生成一个新的弹窗公告，可在 [弹窗公告-列表](./list.md) 中查看，并对副本进行修改或状态管理。
3. **错误码**：复制失败时返回 `105001006`（popup copy fail，如弹窗不存在）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-popup/copy' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 88}'
```

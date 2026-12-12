# 节日装扮-更改状态

> 路径：`POST /api/skill/addons-atmosphere/change-status`
> 批量开启/关闭节日装扮。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 节日装扮 ID 数组，如 `[12]`、`[12, 13]` |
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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意

1. `ids` 为节日装扮 ID 数组，可通过 [节日装扮-列表](./list.md) 获取。
2. `status` 必填，仅支持 1（开启）或 2（关闭）。
3. 开启（`status=1`）时会检查时间区间是否与其他开启方案重叠，冲突时返回 `code=108701006`（活动方案时间冲突）。
4. `ids` 为空或非数组、`status` 非法时返回 `code=108701005`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-atmosphere/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [7],
  "status": 1
}'
```

# webhook-保存配置

> 路径：`POST /api/skill/addons-webhook/set`
> 保存 webhook 插件的配置信息（插件开关状态）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开关状态：1开启，2关闭 |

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

1. `status` 必填。
2. 插件开启后（`status=1`），webhook 订阅配置通过 [webhook-订阅-保存](./save.md) 接口操作。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-webhook/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1
}'
```

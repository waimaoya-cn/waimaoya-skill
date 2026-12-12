# 订单结账备注-保存配置

> 路径：`POST /api/skill/addons-orderremark/set`
> 保存订单结账备注插件的配置信息（插件开关状态）。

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
2. 插件开启后（`status=1`），前台订单结账页面显示备注输入项；备注方案的配置通过 [订单结账备注-保存](./save.md) 接口操作。
3. `status` 传空或缺失时，接口仍返回 `code=200`，但配置不会被保存（状态保持原值），请确保传入 1 或 2。
4. 建议与 [订单结账备注-获取配置](./get.md) 接口配对使用：先调用获取配置接口取得当前状态，在此基础上修改 `status` 后再调用本接口保存，避免直接调用本接口覆盖未知配置。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-orderremark/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1
}'
```

## 补充说明（实测/建议）
1. 建议与 [订单结账备注-获取配置](./get.md) 接口配对使用：先调用获取配置接口取得当前状态，在此基础上修改 `status` 后再调用本接口保存，避免直接调用本接口覆盖未知配置。
2. **status 传空或缺失时返回 200 但配置不保存（实测确认）**，请确保传 1 或 2；建议先 [get](./get.md)。
# 满减活动-结束活动

> 路径：`POST /api/skill/addons-rebate/end-rebate`
> 结束满减活动。结束后的活动将停止参与满减优惠。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 要结束的满减活动 ID |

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
1. `id` 必传，且必须为已存在的满减活动 ID（可通过 [满减活动-列表](./list.md) 获取）。
2. 结束活动后，该活动将不再享受满减优惠；前台商城的满减活动展示也会同步停止。
3. 已被弹窗公告（campaign_rebate 类型）关联的满减活动，结束活动后弹窗中的满减优惠将不再生效，建议同步调整弹窗公告配置。
4. 活动结束后如需继续使用原配置，可通过 [满减活动-复制](./copy.md) 复制为新活动。
5. `id` 缺失时返回错误码 `106401003`（rebate id is empty），请确保传入已存在的满减活动 ID。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-rebate/end-rebate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 47
}'
```

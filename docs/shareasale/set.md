# ShareASale-保存配置

> 路径：`POST /api/skill/addons-shareasale/set`
> 保存 ShareASale 插件配置（开启状态、商户 ID）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `merchant_id` | string | 是 | 商户 ID |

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
1. `status`、`merchant_id` 均为必填。
2. `merchant_id` 为 ShareASale 商户 ID（在 ShareASale 平台注册成为商家后获取）。
3. 保存前建议先通过 [ShareASale-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
4. `status`、`merchant_id` 均为必填。缺省 `status` 时接口会使用默认值 2（关闭），请务必显式传 `status` 与 `merchant_id`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-shareasale/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "merchant_id": "136928"
}'
```

## 补充说明（实测/建议）
1. 保存前建议先通过 [ShareASale-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
2. **部分字段语义（实测确认）**：`status` 未提交（含空 body `{}`）时强制置 2（**覆盖原值**）；`merchant_id` 未提交或传**空串**时保留原值（空值不覆盖）。
3. **类型不校验（实测）**：status 传字符串会原样保存，建议按规范类型提交。
4. 建议完整提交两个字段。
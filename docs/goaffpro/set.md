# GOAFFPRO-保存配置

> 路径：`POST /api/skill/addons-goaffpro/set`
> 保存 GOAFFPRO 插件配置（开启状态、公钥）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | string | 是 | 开启状态：1开启，2关闭（接口按字符串处理，返回也是字符串） |
| `public_key` | string | 是 | 公钥 |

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
1. `status`、`public_key` 均为必填。
2. `public_key` 为 Goaffpro 公钥（在 Goaffpro 平台获取）。
3. 保存前建议先通过 [GOAFFPRO-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
4. 未提交的字段保持原值，空请求体也返回成功但不修改任何配置；文档标为必填表示插件运行所需，建议完整提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-goaffpro/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": "1",
  "public_key": "123321"
}'
```

## 补充说明（实测/建议）
1. 保存前建议先通过 [GOAFFPRO-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
2. 未提交的字段保持原值，空请求体也返回成功但不修改任何配置；文档标为必填表示插件运行所需，建议完整提交。
3. **按字段更新（实测确认）**：未提交字段保留原值；**空请求体返回成功但不修改任何配置**。
4. `status` 为字符串类型（实测：传整数 1 会被服务端转为字符串 `"1"` 保存）；`public_key` 传空串时保留原值（空值不覆盖）。
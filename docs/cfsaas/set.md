# cloudflare saas-保存配置

> 路径：`POST /api/skill/addons-cfsaas/set`
> 保存 cloudflare saas 插件的配置。与获取配置 API 配对使用。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | cloudflare saas 插件的开启状态。`1` 开启，`2` 关闭 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `data` | Array | 返回数据（保存成功时为空数组） |
| `message` | String | 执行结果的文字描述 |

## 注意
1. 本 API 与 [cloudflare saas-获取配置](./get.md) 配对使用：先通过获取配置 API 获取配置值，当返回的 `admin_status` 值为 `1`、`admin_is_force` 值为 `2` 时，才可以调用本 API 进行保存。
2. 当获取配置返回 `admin_status` 为 `2`（服务端后台关闭）时，商家端强制不可用，不可以调用本 API 保存。
3. 当获取配置返回 `admin_is_force` 为 `1`（服务端强制商家端开启）时，不可以调用本 API 保存。
4. 使用前需要在服务端后台配置好 Cloudflare SaaS，商家端才可以使用本插件。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-cfsaas/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1
}'
```

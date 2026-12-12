# cloudflare saas-获取配置

> 路径：`GET /api/skill/addons-cfsaas/get`
> 获取 cloudflare saas 插件的配置信息。使用前需要在服务端后台配置好 Cloudflare SaaS，商家端才可以使用。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "admin_status": 1,
        "admin_is_force": 2
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.status` | int | cloudflare saas 插件的开启状态。`1` 开启，`2` 关闭 |
| `data.admin_status` | int | 服务端后台 cloudflare saas 的状态。`1` 开启，`2` 关闭。如果服务端后台的状态为关闭，则商家端后台强制不可用，不可以调用 [cloudflare saas-保存配置](./set.md) 进行保存 |
| `data.admin_is_force` | int | 服务端后台-强制商家端开启状态。`1` 代表商家端强制开启，`2` 代表商家端可以自定义。当值为 `1` 时，不可以调用 [cloudflare saas-保存配置](./set.md) 进行保存（因为是强制开启） |

## 商家端最终开启状态计算

商家端 cloudflare saas 的最终开启状态按以下逻辑计算：

| admin_status | admin_is_force | status | 最终判定 |
|--------------|----------------|--------|----------|
| `1` | `1` | — | `最终开启` |
| `1` | `2` | `1` | `最终开启` |
| 其他情况 | — | — | `最终关闭` |

1. 当 `admin_status` 值为 `1`，`admin_is_force` 值为 `1`，则直接判定为 `最终开启`。
2. 当 `admin_status` 值为 `1`，`admin_is_force` 值为 `2`，`status` 值为 `1`，则直接判定为 `最终开启`。
3. 其他情况判定为 `最终关闭`。

通过上面的逻辑，如果是 `最终开启`，则代表该插件有效。
## 注意
1. 本 API 与 [cloudflare saas-保存配置](./set.md) 配对使用。
2. 仅当返回的 `admin_status` 值为 `1`、`admin_is_force` 值为 `2` 时，才可以调用保存配置 API 进行保存。
3. 购买一个 CF Pro 版本，通过 SaaS 方案即可托管 100+ 个独立站，相当于 100 个独立站都购买了 Pro，节省成本。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cfsaas/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

# cloudflare saas (CF SaaS)

> 子文档目录：`docs/cfsaas/`。
> 插件：Addons Cfsaas — Cloudflare SaaS 托管（一个 CF Pro 托管 100+ 独立站）。

## 概念

WaiMaoYa 对 Cloudflare 的对接以 site 站点方式（每站一个 site）；SaaS 方案用一个 CF Pro 托管整个站群，解决成本、店铺关联与货币 cookie 缓存问题。使用前需在服务端后台配置好。

## 最终开启状态计算

| admin_status | admin_is_force | status | 最终判定 |
|:---:|:---:|:---:|------|
| 1 | 1 | — | 开启（强制） |
| 1 | 2 | 1 | 开启 |
| 其他 | — | — | 关闭 |

## 使用流程

```
get（取 status/admin_status/admin_is_force）
  → 仅当 admin_status=1 且 admin_is_force=2 时，set 保存商家端 status
  → admin_status=2 或 admin_is_force=1 时禁止 set，告知由服务端管理
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-cfsaas/get` | GET | [get](./cfsaas/get.md) |
| 保存配置 | `/api/skill/addons-cfsaas/set` | POST | [set](./cfsaas/set.md) |

## 注意事项

1. 🔴 **保存条件**：仅 `admin_status=1` 且 `admin_is_force=2` 时可 set；其他情况禁止调用并告知用户由服务端管理。
2. SaaS 模式 CF 缓存刷新有服务端限制（是否允许/时间段），商家端刷新缓存可能受限——调用 [刷新缓存](./shop-info/reflush_cache.md) 失败时先检查本配置，受限则告知用户联系管理员在服务端后台处理。
3. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

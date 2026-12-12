# 屏蔽国家访问 (BlockAccess)

> 子文档目录：`docs/blockaccess/`。
> 插件：Addons Blockaccess — 屏蔽指定国家的 IP 访问前台商城。

## 概念

设置屏蔽的国家代码（ISO 代码，如 JP=日本），被屏蔽国家的 IP 访问前台将被阻止。

> ⚠️ **必须商城套了 Cloudflare（CF）才可使用**，否则插件无法生效。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭 |
| `block_country_codes` | 屏蔽国家 ISO 代码数组（如 `["JP"]`） |

## 使用流程

```
get（查看当前配置）→ set（建议完整提交 status + block_country_codes）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-blockaccess/get` | GET | [get](./blockaccess/get.md) |
| 保存配置 | `/api/skill/addons-blockaccess/set` | POST | [set](./blockaccess/set.md) |

## 注意事项

1. **set 按字段更新（实测）**：未传字段保留原值；**空数组/空串/status=0 无法清空已存配置**（保留原值）。
2. 类型不校验（status 传字符串会保存为字符串），请按规范类型提交。
3. 必须 CF 环境；本地测试被屏蔽时，后台去除国家并重新打开浏览器即可恢复访问。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

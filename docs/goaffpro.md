# GOAFFPRO插件 (Goaffpro)

> 子文档目录：`docs/goaffpro/`。
> 插件：Addons Goaffpro — 对接 Goaffpro 联盟营销追踪工具。

## 概念

在 Goaffpro 平台获取公钥（public_key），填入 WaiMaoYa 插件配置并开启，即可对接 Goaffpro 联盟营销追踪。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | **字符串** `"1"`开启 `"2"`关闭（接口按字符串处理） |
| `public_key` | Goaffpro 公钥 |

## 使用流程

```
get（查看当前配置）→ set（建议完整提交 status + public_key）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-goaffpro/get` | GET | [get](./goaffpro/get.md) |
| 保存配置 | `/api/skill/addons-goaffpro/set` | POST | [set](./goaffpro/set.md) |

## 注意事项

1. **仅 B2C 店铺可用**。
2. **set 按字段更新（实测）**：未提交字段保留原值；空请求体返回成功但**不修改任何配置**（与其他插件 status 缺省即关闭不同）。
3. `status` 为字符串，传 `"1"`/`"2"`。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

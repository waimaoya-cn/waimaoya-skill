# ShareASale插件 (ShareASale)

> 子文档目录：`docs/shareasale/`。
> 插件：Addons ShareASale — 对接 ShareASale（SAS）联属网络营销平台。

## 概念

在 ShareASale 平台注册成为商家（Merchant）后获取商户 ID，填入 WaiMaoYa 插件配置并开启，即可对接 SAS 联属网络营销。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭；**未提交时强制置 2（覆盖原值，实测）** |
| `merchant_id` | ShareASale 商户 ID；未提交时保留原值 |

## 使用流程

```
get（查看当前配置）→ set（建议完整提交 status + merchant_id）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-shareasale/get` | GET | [get](./shareasale/get.md) |
| 保存配置 | `/api/skill/addons-shareasale/set` | POST | [set](./shareasale/set.md) |

## 注意事项

1. **set 部分字段语义（实测）**：status 未提交（含空 body）强制置 2 覆盖；merchant_id 未提交保留原值。
2. 建议完整提交两个字段；`code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

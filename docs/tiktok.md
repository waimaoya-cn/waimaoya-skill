# tiktok插件 (TikTok)

> 子文档目录：`docs/tiktok/`。
> 插件：Addons TikTok — 集成 tiktok 像素，加载 tiktok js，将事件（加购/创建订单/结账/添加支付方式/支付成功）发送给 tiktok。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭；**未提交时强制置 2（覆盖原值，实测）** |
| `pix_id` | TikTok Pixel ID；未提交时保留原值 |
| `dev_mode` | 开发者模式 1开启 2关闭；未提交时保留原值 |

## 使用流程

```
get（查看当前配置）→ set（建议完整提交 status + pix_id + dev_mode）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-tiktok/get` | GET | [get](./tiktok/get.md) |
| 保存配置 | `/api/skill/addons-tiktok/set` | POST | [set](./tiktok/set.md) |

## 注意事项

1. **set 部分字段语义（实测）**：status 未提交强制置 2（覆盖原值）；pix_id/dev_mode 未提交保留原值。
2. **类型不校验（实测）**：status/dev_mode 传字符串、pix_id 传数字都会原样保存，建议按规范类型提交。
3. 开启后 WaiMaoYa 自动加载 tiktok js 并打点事件。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

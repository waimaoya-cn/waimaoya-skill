# 地址信息自动补全 (AutoAddress)

> 子文档目录：`docs/autoaddress/`。
> 插件：Addons AutoAddress — 结账页收货地址即时自动补全（Google Maps Places 自动补全），提升结账转化率。

## 概念

基于 **Google Maps JavaScript API 地点库**的自动补全：用户在结账页输入收货地址时即时地点预测，减少手动填写错误与订单流失（尤其手机 H5 用户）。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭 |
| `apikey` | Google Maps API Key（返回时脱敏） |

## 使用流程

```
get（获取当前配置，apikey 为脱敏值）→ 修改 status → set（apikey 可原样回传脱敏值，系统保留原 Key）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-autoaddress/get` | GET | [get](./autoaddress/get.md) |
| 保存配置 | `/api/skill/addons-autoaddress/set` | POST | [set](./autoaddress/set.md) |

## 注意事项

1. **仅 B2C 店铺可用**：B2B 店铺调用返回店铺类型不支持错误。
2. `apikey` 返回**脱敏值**；set 提交该脱敏值会**保留原 Key**（实测），不会覆盖。
3. set 按字段更新（实测）：只传 status 时 apikey 保留原值。
4. `apikey` 需为有效 Google Maps Key 且启用 Places Library（地点库）权限，否则前台不生效。
5. **⚠️ apikey 不可恢复**：get 仅返回脱敏值；误用非脱敏值覆盖后原 Key 无法从系统找回，只能后台重新配置。仅改 status 时不要传 apikey。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

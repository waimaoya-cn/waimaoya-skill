# 虚拟物流 (VirtualShipping)

> 子文档目录：`docs/virtualshipping/`。
> 插件：Addons Virtualshipping — 零库存模式下，发货前在订单详情页显示虚拟物流（备货流程）信息。

## 概念

面向零库存运营：用户下单后商家先采购再发货（需几天）。虚拟物流在**发货前**于订单详情页显示备货流程（付款确认→准备→质检→包装→交承运人），减少用户焦虑；**发货后显示真实物流，虚拟信息全部隐藏**。

## 节点展示规则

节点按 `trigger_time`（付款后秒数）**从小到大排序**展示，到达设定时间即显示对应节点。

## 使用流程

```
配置：get → set（开关/模块标题/图标颜色）
节点：create（trigger_time+图标+标题+内容）→ list / info → update / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-virtualshipping/get` | GET | [get](./virtualshipping/get.md) |
| 保存配置 | `/api/skill/addons-virtualshipping/set` | POST | [set](./virtualshipping/set.md) |
| 列表 | `/api/skill/addons-virtualshipping/list` | GET | [list](./virtualshipping/list.md) |
| 详情 | `/api/skill/addons-virtualshipping/info` | GET | [info](./virtualshipping/info.md) |
| 创建 | `/api/skill/addons-virtualshipping/create` | POST | [create](./virtualshipping/create.md) |
| 更新 | `/api/skill/addons-virtualshipping/update` | POST | [update](./virtualshipping/update.md) |
| 删除 | `/api/skill/addons-virtualshipping/delete` | POST | [delete](./virtualshipping/delete.md) |

## 注意事项

1. 多语言 `{name, lang_params}`（title/content/模块标题）。
2. trigger_time 单位秒，节点按时间从小到大排序。
3. icon_color_value 在 icon_color_type=2 时必填。
4. 发货后虚拟物流自动隐藏。
5. 删除不可逆。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

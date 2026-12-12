# 商品详情页运费 (ProdShipping)

> 子文档目录：`docs/prodshipping/`。
> 插件：Addons Prodshipping — 商品详情页显示运费信息。
> 🔴 **B2C 店铺专属插件**，B2B 店铺调用返回店铺类型不支持错误。

## 概念

商品详情页显示运费信息：通过顾客 IP 获取国家显示 ship to，展示货运方式与物流描述。

## 使用流程

```
配置：get → set（开关/运费计算/匹配规则/图标/链接/颜色）
方案：create（名称/关联商品/权重/运输条款）→ list / info → update / change-status / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodshipping/get` | GET | [get](./prodshipping/get.md) |
| 保存配置 | `/api/skill/addons-prodshipping/set` | POST | [set](./prodshipping/set.md) |
| 列表 | `/api/skill/addons-prodshipping/list` | GET | [list](./prodshipping/list.md) |
| 详情 | `/api/skill/addons-prodshipping/info` | GET | [info](./prodshipping/info.md) |
| 创建 | `/api/skill/addons-prodshipping/create` | POST | [create](./prodshipping/create.md) |
| 更新 | `/api/skill/addons-prodshipping/update` | POST | [update](./prodshipping/update.md) |
| 更改状态 | `/api/skill/addons-prodshipping/change-status` | POST | [change-status](./prodshipping/change-status.md) |
| 删除 | `/api/skill/addons-prodshipping/delete` | POST | [delete](./prodshipping/delete.md) |

## 注意事项

1. 基础配置 icon_value 6 选 1；方案 content 子项 icon_value 20 选 1（对照表见对应子文档）。
2. shipping_show_type：1 优先最小金额 / 2 按优先级匹配。
3. 关联商品：product_type 1=全部/2=专辑/3=商品。
4. B2C 专属（B2B 返回店铺类型不支持）。
5. 删除不可逆。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

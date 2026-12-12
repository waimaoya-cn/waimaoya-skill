# 商品批发价格 (Wholesale)

> 子文档目录：`docs/wholesale/`。
> 插件：Addons Wholesale — 顾客多件购买享批发价（买得越多单价越便宜）。

## 概念

商品详情页购买多件时享受阶梯批发价（如 1 件 $10、2 件 $9.2/件、3 件 $8.6/件）。批发价格数据在**商品编辑页**为每个规格设置；本插件 API 只负责**开关状态**与**前台展示样式**（颜色、文字大小）。

## 使用流程

```
get（当前配置）→ 修改 status / diy_config → set 保存
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-wholesale/get` | GET | [get](./wholesale/get.md) |
| 保存配置 | `/api/skill/addons-wholesale/set` | POST | [set](./wholesale/set.md) |

## 注意事项

1. 批发价格数据在商品编辑页设置（非本插件 API）。
2. 🔴 前台生效需三者缺一不可：插件存在 + 开启 + 商品已设置批发价。
3. diy_config：price_color_type（1 默认/2 自定义）、text_size 仅 small/middle/big。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

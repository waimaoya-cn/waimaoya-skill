# 商品移入换图 (ProdTwoImage)

> 子文档目录：`docs/prodtwoimage/`。
> 插件：Addons Prodtwoimage — 控制商品列表页鼠标悬停时自动切换为第二张图片。

## 概念

开启后商品列表页鼠标移入商品卡片时，主图自动切换为商品的第二张图片，提升浏览体验。

## 使用流程

```
获取当前配置 (get) → 修改 status → 保存 (set)
```

> ⚠️ 先 get 拿到当前状态，修改后再 set。

## API 一览

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取配置 | `/api/skill/addons-prodtwoimage/get` | GET | 查看当前开关状态 | [get](./prodtwoimage/get.md) |
| 保存配置 | `/api/skill/addons-prodtwoimage/set` | POST | 开启/关闭移入换图 | [set](./prodtwoimage/set.md) |

## 注意事项

1. 仅一个字段 `status`：`1` 开启，`2` 关闭
2. 🔴 **`status` 未提交会被重置为默认值 `2`（关闭）**（实测确认，区别于按字段更新的模块）——必须先 get 拿当前值，完整提交 `status`
3. 功能依赖商品**至少 2 张图片**：只有一张图的商品不会切换（属商品数据问题，非插件故障）
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 商品组合购买 (GroupBuy)

> 子文档目录：`docs/groupbuy/`。
> 插件：Addons Groupbuy — 商品搭配组合购买（详情页搭配推荐，如西装+领带+皮鞋）。
> 🔴 **B2C 店铺专属插件**，B2B 店铺调用返回店铺类型不支持错误。

## 使用流程

```
创建方案 (create，仅名称) → 添加商品 (add-and-delete-product)
  → 查看 (list / info / product-list / select-list)
  → 维护 (update 改名称 / delete-product 移除商品 / delete 删方案)
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-groupbuy/list` | GET | [list](./groupbuy/list.md) |
| 详情 | `/api/skill/addons-groupbuy/info` | GET | [info](./groupbuy/info.md) |
| 创建 | `/api/skill/addons-groupbuy/create` | POST | [create](./groupbuy/create.md) |
| 更新 | `/api/skill/addons-groupbuy/update` | POST | [update](./groupbuy/update.md) |
| 删除 | `/api/skill/addons-groupbuy/delete` | POST | [delete](./groupbuy/delete.md) |
| 下拉列表 | `/api/skill/addons-groupbuy/get-group-select` | GET | [select-list](./groupbuy/select-list.md) |
| 商品列表 | `/api/skill/addons-groupbuy/get-group-product-list` | GET | [product-list](./groupbuy/product-list.md) |
| 更新商品 | `/api/skill/addons-groupbuy/update-group-product` | POST | [add-and-delete-product](./groupbuy/add-and-delete-product.md) |
| 删除商品 | `/api/skill/addons-groupbuy/unbind-group-product` | POST | [delete-product](./groupbuy/delete-product.md) |

## 注意事项

1. 🔴 **一个商品只能属于一个组合方案**：添加到其他组合时会自动从原组合移出。
2. 组合内商品建议 ≤4-5 个（官方建议 4 个以内）。
3. 更新接口仅改方案名称，不影响已关联商品；删除方案会清理商品关联（不可逆）。
4. 商品 ID 来自 [商品列表](./products/api/product-list.md)。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 商品加购限制 (CartLimit)

> 子文档目录：`docs/cartlimit/`。
> 插件：Addons Cartlimit — 商品最低起购金额限制（Buy Now / 购物车）。

## 概念

对特定商品设置**最低起购金额**限制。开启后前台购买金额低于限制值时报错。

> ⚠️ 限制的是**金额**（非购买个数），以店铺基础货币为单位。

## 两个金额限制

1. **Buy Now 最低起购金额**：商品详情页 Buy Now 生成订单时检测（对 Add to Cart **无效**）。
2. **购物车最低起购金额**：购物车 Checkout 生成订单时检测。

## 使用流程

```
get（当前配置）→ set 保存（总开关 + 两个金额限制）
```

> 变体最小起购数量 `buy_min_count` 在商品创建/更新接口的 variants 部分设置（[商品创建](./products/api/product-create.md)）。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-cartlimit/get` | GET | [get](./cartlimit/get.md) |
| 保存配置 | `/api/skill/addons-cartlimit/set` | POST | [set](./cartlimit/set.md) |

## 注意事项

1. 限制金额非个数；金额以 shop_base_currency_code 货币为单位。
2. Buy Now 限制只对立即购买有效，Add to Cart 无效。
3. 两个金额字段在对应开关为 1 时必填。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

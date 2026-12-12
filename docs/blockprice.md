# 屏蔽价格 (BlockPrice)

> 子文档目录：`docs/blockprice/`。
> 插件：Addons Blockprice — B2C 隐藏商品价格（全部隐藏或登录后显示）。

## 概念

隐藏 B2C 商品价格，两种方式：

1. **屏蔽价格**：无论用户是否登录，都无法查看价格。
2. **登录后显示价格**：游客不显示价格，登录后显示。

可选：设置只有登录用户才可下单（配合使用）。

## 使用流程

```
get（当前配置）→ set 保存 → 刷新缓存前台生效
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-blockprice/get` | GET | [get](./blockprice/get.md) |
| 保存配置 | `/api/skill/addons-blockprice/set` | POST | [set](./blockprice/set.md) |

## 注意事项

1. type：1 屏蔽价格 / 2 登录后显示价格。
2. list_desc_status：是否屏蔽商品列表描述（详情页）——控制前台 [商品列表描述](./prodlistattr.md) 模块内容的显示。
3. text 多语言 `{name, lang_params, color}`。
4. **保存后需刷新缓存前台生效**（[刷新缓存](./shop-info/reflush_cache.md)）。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

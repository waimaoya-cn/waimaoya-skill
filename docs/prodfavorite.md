# 商品收藏 (ProdFavorite)

> 子文档目录：`docs/prodfavorite/`。
> 插件：Addons Prodfavorite — 商品收藏功能，含配置、顾客收藏列表、收藏排行。

## 概念

- **配置**：开关、顶部/侧栏图标显示、默认收藏夹名称（支持多语言）
- **顾客收藏列表**：按收藏夹分组查看指定顾客的收藏商品
- **收藏排行**：全部商品被收藏的次数排名（Top 100）

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodfavorite/get` | GET | [get](./prodfavorite/get.md) |
| 保存配置 | `/api/skill/addons-prodfavorite/set` | POST | [set](./prodfavorite/set.md) |
| 顾客收藏列表 | `/api/skill/addons-prodfavorite/get-customer-favorite-products` | GET | [customer-favorite-list](./prodfavorite/customer-favorite-list.md) |
| 收藏排行 Top100 | `/api/skill/addons-prodfavorite/product-top100` | GET | [top-100](./prodfavorite/top-100.md) |

## 无 API 功能（前台 UI 操作）

收藏夹的创建/改名/删除/分享、收藏夹内商品删除/移动、分享链接访问等均为**前台商城 UI 功能，无后台 API**；用户提出时明确说明当前 skill 仅支持配置、顾客收藏列表查询与收藏排行。

## 注意事项

1. get/set 配对：**先 get 再 set**；set 按字段更新，未提交字段保持原值（实测确认不会清空）；仍建议把 4 个字段一起提交
2. `default_name` 为多语言对象：`name` 是基础语言文本，`lang_params` 是各语言版本（语言码来自 [店铺语言](./shop-info/languages.md)，如 `{ cn, ja, tw, it, de, fr }`）
3. 顾客收藏列表需传 `customer_id`（来自 [客户](./customer.md) 模块，如官方示例 558），返回**双层嵌套** `data.products.favorites`，官方**不支持分页**；收藏排行**必须传 `begin_at`+`end_at`**（不传返回空列表），返回 `data.products`
4. 多参数查询（如时间区间）用 `--query` 文件，避免 Windows shell 拆断 `&`
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件（本模块为通用插件）

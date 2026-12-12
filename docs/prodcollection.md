# 商品专辑列表 (ProdCollection)

> 子文档目录：`docs/prodcollection/`。
> 插件：Addons Prodcollection — 前台商品专辑展示增强（自定义专辑过滤 + 商品专辑页 + 专辑列表页）。

## 概念

1. **自定义专辑过滤**：专辑页过滤区加入「商品专辑」下拉条，点击跳转到对应专辑页。
2. **商品专辑页（所有商品）**：前台 `/collections/all`，默认包含所有商品。
3. **专辑列表页**：前台 `/collections`，展示后台添加的专辑列表。

## 使用流程

```
配置：get → set（3 部分开关与内容）
自定义专辑过滤：custom-filter-create → list/info → update / delete
专辑列表页：collections-create → list/info → update / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodcollection/get` | GET | [get](./prodcollection/get.md) |
| 保存配置 | `/api/skill/addons-prodcollection/set` | POST | [set](./prodcollection/set.md) |
| 过滤-列表 | `/api/skill/addons-prodcollection/list` | GET | [custom-filter-list](./prodcollection/custom-filter-list.md) |
| 过滤-详细 | `/api/skill/addons-prodcollection/info` | GET | [custom-filter-info](./prodcollection/custom-filter-info.md) |
| 过滤-创建 | `/api/skill/addons-prodcollection/create` | POST | [custom-filter-create](./prodcollection/custom-filter-create.md) |
| 过滤-更新 | `/api/skill/addons-prodcollection/update` | POST | [custom-filter-update](./prodcollection/custom-filter-update.md) |
| 过滤-删除 | `/api/skill/addons-prodcollection/delete` | POST | [custom-filter-delete](./prodcollection/custom-filter-delete.md) |
| 专辑页-列表 | `/api/skill/addons-prodcollection/page-list` | GET | [collections-list](./prodcollection/collections-list.md) |
| 专辑页-详细 | `/api/skill/addons-prodcollection/page-info` | GET | [collections-info](./prodcollection/collections-info.md) |
| 专辑页-创建 | `/api/skill/addons-prodcollection/page-create` | POST | [collections-create](./prodcollection/collections-create.md) |
| 专辑页-更新 | `/api/skill/addons-prodcollection/page-update` | POST | [collections-update](./prodcollection/collections-update.md) |
| 专辑页-删除 | `/api/skill/addons-prodcollection/page-delete` | POST | [collections-delete](./prodcollection/collections-delete.md) |

## 注意事项

1. 🔴 **collection_id 唯一**：同一专辑不能出现在 2 条过滤记录 / 2 条专辑页数据中。
2. ⚠️ **多语言结构不同**：配置用 `{name, language_name}`；数据（custom_name）用 `{name, lang_params}`。
3. 开启配置后需添加对应数据前台才显示（过滤需 custom-filter 数据；专辑页需 page 数据）。
4. 删除不可逆。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

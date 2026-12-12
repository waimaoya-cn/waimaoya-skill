# 商品附加属性 (ProdAttr)

> 子文档目录：`docs/prodattr/`。
> 插件：Addons Prodattr — 商品格式化附加属性（属性 + 子项，支持多语言）。

## 概念

附加属性是格式化的商品数据（如材质/风格/袖长），以"属性 + 子项"结构展示在商品详情页，与描述内容不同。

## 使用流程

```
配置：get → set（status/show_type）
属性：attr-create → attr-info/attr-update → attr-delete（批量）
子项：items-save / items-save-all → items-list → items-delete
商品：attr-and-items（取属性+子项）→ product-mutil-update（批量设置）
```

1. 属性与子项为一对多；名称均支持多语言（`name` 默认语言 + `languages` 各语言）。
2. 商品批量设置时用 [所有属性及子项](./prodattr/attr-and-items.md) 取 `attr_id`/`item_ids`，商品 ID 来自 [商品列表](./products/api/product-list.md)。
3. `update_type`：1=覆盖（清除原有重设），2=仅更新（保留原有）。
4. 错误码：`106901001` attr id empty / `106901002` save fail(name empty) / `106901003` delete fail / `106901005` item id empty / `106901006` item save fail(attr_id empty) / `106901007` item delete fail / `106901009` mutil update fail。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodattr/get` | GET | [get](./prodattr/get.md) |
| 保存配置 | `/api/skill/addons-prodattr/set` | POST | [set](./prodattr/set.md) |
| 属性列表 | `/api/skill/addons-prodattr/attr-list` | GET | [attr-list](./prodattr/attr-list.md) |
| 属性下拉 | `/api/skill/addons-prodattr/attr-enable-list` | GET | [attr-select-list](./prodattr/attr-select-list.md) |
| 属性详情 | `/api/skill/addons-prodattr/attr-info` | GET | [attr-info](./prodattr/attr-info.md) |
| 属性创建 | `/api/skill/addons-prodattr/attr-create` | POST | [attr-create](./prodattr/attr-create.md) |
| 属性更新 | `/api/skill/addons-prodattr/attr-update` | POST | [attr-update](./prodattr/attr-update.md) |
| 属性删除 | `/api/skill/addons-prodattr/attr-delete` | POST | [attr-delete](./prodattr/attr-delete.md) |
| 所有属性及子项 | `/api/skill/addons-prodattr/get-attr-all-and-items` | GET | [attr-and-items](./prodattr/attr-and-items.md) |
| 子项列表 | `/api/skill/addons-prodattr/items-list` | GET | [items-list](./prodattr/items-list.md) |
| 子项保存 | `/api/skill/addons-prodattr/items-save` | POST | [items-save](./prodattr/items-save.md) |
| 子项保存多个 | `/api/skill/addons-prodattr/items-save-all` | POST | [items-save-all](./prodattr/items-save-all.md) |
| 子项删除 | `/api/skill/addons-prodattr/items-delete` | POST | [items-delete](./prodattr/items-delete.md) |
| 商品批量设置 | `/api/skill/addons-prodattr/product-mutil-update` | POST | [mutil-product-set-attr](./prodattr/mutil-product-set-attr.md) |

## 注意事项

1. 删除属性/子项不可逆。
2. 🔴 批量设置 `update_type=1`（覆盖）会**清除商品原有附加属性**再重设，执行前需向用户确认；`2`（仅更新）保留原有。
2. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 商品自定义属性 (AdditionAttr)

> 子文档目录：`docs/additionattr/`。
> 插件：Addons Additionattr — 商品详情页加购前的自定义属性勾选（与库存无关，区别于商品规格）。

## 概念

顾客加购前勾选的属性：下拉选择、复选框、文件上传、图片色卡、文本输入、文本选项等（如选颜色尺码、延长保修、上传文件、勾选条款）。与商品规格的区别：**自定义属性与库存无直接关系**。

## 使用流程

```
save 创建（不带 id）→ add-and-delete-products 绑定商品
  → 查看（list / info / select-list / products）
  → save 更新（带 id，先 info）→ delete-products / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-additionattr/list` | GET | [list](./additionattr/list.md) |
| 详细 | `/api/skill/addons-additionattr/info` | GET | [info](./additionattr/info.md) |
| 保存（创建/更新） | `/api/skill/addons-additionattr/save` | POST | [save](./additionattr/save.md) |
| 删除 | `/api/skill/addons-additionattr/delete` | POST | [delete](./additionattr/delete.md) |
| 下拉列表 | `/api/skill/addons-additionattr/get-group-select` | GET | [select-list](./additionattr/select-list.md) |
| 商品列表 | `/api/skill/addons-additionattr/get-group-product-list` | GET | [products](./additionattr/products.md) |
| 更新商品 | `/api/skill/addons-additionattr/update-group-product` | POST | [add-and-delete-products](./additionattr/add-and-delete-products.md) |
| 删除商品 | `/api/skill/addons-additionattr/unbind-group-product` | POST | [delete-products](./additionattr/delete-products.md) |

## 注意事项

1. ⚠️ **attr_info 为复杂 JSON**：6 种属性类型（select/checkbox/file_upload/image_options/input_text/text_options），服务端会做结构校验，按 [save](./additionattr/save.md) 字段说明构造。
2. ⚠️ 多语言对象为 `{"value": "...", "language": {}}`（字段是 `value`，不是 `name`）。
3. create/update 已合并至 save（不带 id=创建，带 id=更新）。
4. 商品 ID 来自 [商品列表](./products/api/product-list.md)。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

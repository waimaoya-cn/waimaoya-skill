# 商品说明文件下载 (ProdDLFile)

> 子文档目录：`docs/proddlfile/`。
> 插件：Addons Proddlfile — 商品详情页说明书/手册下载。

## 概念

管理商品附带的说明文件（使用说明书、产品手册等），顾客在商品详情页下载。**两种下载模式**：

1. **直接下载**：点击按钮直接下载文件。
2. **email 附件**：顾客填写姓名+邮箱，系统发邮件附件；同时自动创建顾客用户（后台顾客列表可见，便于 EDM 营销）。邮件模板在 [消息通知](./notice.md) 插件编辑。

## 使用流程

```
文件先上传(base-download) → create(含file_info) → 关联商品(add-and-delete-product)
  → 查看(list / info / product-list) → update / delete-product / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-proddlfile/list` | GET | [list](./proddlfile/list.md) |
| 详细 | `/api/skill/addons-proddlfile/info` | GET | [info](./proddlfile/info.md) |
| 创建 | `/api/skill/addons-proddlfile/create` | POST | [create](./proddlfile/create.md) |
| 更新 | `/api/skill/addons-proddlfile/update` | POST | [update](./proddlfile/update.md) |
| 删除 | `/api/skill/addons-proddlfile/delete` | POST | [delete](./proddlfile/delete.md) |
| 商品列表 | `/api/skill/addons-proddlfile/get-group-product-list` | GET | [product-list](./proddlfile/product-list.md) |
| 更新商品 | `/api/skill/addons-proddlfile/update-group-product` | POST | [add-and-delete-product](./proddlfile/add-and-delete-product.md) |
| 删除商品 | `/api/skill/addons-proddlfile/unbind-group-product` | POST | [delete-product](./proddlfile/delete-product.md) |

## 注意事项

1. ⚠️ 商品相关接口参数是 `id`（下载文件 ID，非 group_id）。
2. ⚠️ file_info 子项字段名 `descrition`（官方拼写少个 p），多语言结构 `{name, language}`。
3. file_path 非 http 开头时用 api_base_url 拼接（[网站基础URL](./shop-info/site_base_url.md)）。
4. 文件来自 [下载文件](./base-download.md) 模块上传。
5. 删除不可逆。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

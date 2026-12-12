# 商品组 (ProdGroup)

> 子文档目录：`docs/prodgroup/`。
> 插件：Addons Prodgroup — 商品组聚合，前台商品详情页组内商品切换。

## 概念

将多个商品聚合为一个组，前台商品详情页可点击在组内商品之间切换（类似规格交互但切换的是不同商品）。适合把某商品拆分成多个商品后聚合（如婚纱、便于 feed 等）。waimaoya-4.14.0+ 支持展示方式「商品主图」。

## 配置字段

| 字段 | 说明 |
|------|------|
| `status` | `1` 开启，`2` 关闭 |
| `show_type` | 展示方式：`1` 文字，`2` 商品主图 |
| `group_name` | 组名称（后台查看用） |
| `title` | 多语言标题 `{name, lang_params}` |
| `is_need_popup` | 说明信息开关：`1` 开，`2` 关 |
| `popup_link_text` | 说明锚文本（`is_need_popup=1` 时必填；`2` 时可完全省略，实测确认） |
| `popup_content` | 说明详细内容（`is_need_popup=1` 时必填，含 open_type/image/content/链接选择器等；`2` 时可完全省略） |

## 使用流程

```
创建 (create) → 添加商品 (add-product) → 设置自定义标题 (custom-title)
  → 查看 (list / product-list) / 更新 (info → update)
  → 删除 (delete / delete-product)
```

1. 商品 ID 来自 [商品列表](./products/api/product-list.md)；组内关联记录 `id` 来自 [商品组-商品列表](./prodgroup/product-list.md)。
2. 更新组前先 [详细](./prodgroup/info.md) 拿完整数据（含 popup 结构）。
3. 链接选择器 `url_type` 枚举以 [详细](./prodgroup/info.md) 返回为准。
4. 图片（popup_content.image）先 [图片上传](./base-images/upload.md)。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-prodgroup/list` | GET | [list](./prodgroup/list.md) |
| 详细 | `/api/skill/addons-prodgroup/info` | GET | [info](./prodgroup/info.md) |
| 创建 | `/api/skill/addons-prodgroup/create` | POST | [create](./prodgroup/create.md) |
| 更新 | `/api/skill/addons-prodgroup/update` | POST | [update](./prodgroup/update.md) |
| 删除 | `/api/skill/addons-prodgroup/delete` | POST | [delete](./prodgroup/delete.md) |
| 商品列表 | `/api/skill/addons-prodgroup/get-group-product-list` | GET | [product-list](./prodgroup/product-list.md) |
| 更新商品 | `/api/skill/addons-prodgroup/update-group-product` | POST | [add-product](./prodgroup/add-product.md) |
| 删除商品 | `/api/skill/addons-prodgroup/unbind-group-product` | POST | [delete-product](./prodgroup/delete-product.md) |
| 自定义标题 | `/api/skill/addons-prodgroup/update-title` | POST | [custom-title](./prodgroup/custom-title.md) |

## 注意事项

1. 删除商品组不可恢复，组内商品关系一并解除。
2. 自定义标题建议 ≤20 字符。
3. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

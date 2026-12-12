# 商品Tag

商品 Tag（标签）用于对商品进行标签化管理（如 `bikini`、`white`、`black`）。创建 Tag 后，可在商品创建/更新时通过 `tags` 字段关联，前台商品详情页展示对应标签。

## API 一览

| 操作 | 路径 | 方法 | 详细文档 |
|------|------|------|----------|
| 商品Tag-列表 | `/api/skill/product-tag/list` | GET | [list.md](./product-tag/list.md) |
| 商品Tag-详情 | `/api/skill/product-tag/info` | GET | [info.md](./product-tag/info.md) |
| 商品Tag-创建 | `/api/skill/product-tag/create` | POST | [create.md](./product-tag/create.md) |
| 商品Tag-更新 | `/api/skill/product-tag/update` | POST | [update.md](./product-tag/update.md) |
| 商品Tag-删除 | `/api/skill/product-tag/delete` | POST | ⚠️ | [delete.md](./product-tag/delete.md) |

---

## 生命周期流程

```
创建 Tag（title）→ 得到 id
  ↓
关联商品：商品创建/更新时 tags 传 {"id":223} 或 {"title":"white","id":""}
  ↓
查询：列表（title 模糊 / first_letter 筛选）、详情（id）
  ↓
更新：先 info 确认 id → 提交 {id, title}
  ↓
删除：ids 批量，同步清理商品关联（不可恢复）
```

## 与商品 API 的关联

- [商品创建](./products/api/product-create.md) / [商品全量更新](./products/api/product-update.md) 的顶层 `tags` 数组关联 Tag。
- `tags[]` 元素两种传法：
  - `{"id": 223, "title": "bikini"}`：关联已有 Tag（id+title 都传，实测有效）
  - `{"title": "white", "id": ""}`：只传 title，系统自动创建或匹配已有 Tag
  - ⚠️ **只传 `{"id":223}` 不生效**（商品保存后 Tag 不会关联），必须带 title
- 商品详情返回的 `tagIds` 即商品已关联的 Tag 列表。

## 重要规则

1. `title` 统一小写保存，同一店铺内不可重复。
2. `first_letter` 系统自动生成：英文开头取小写首字母，中文/数字/符号开头固定为 `#`。
3. 创建/更新只接收 `title`（更新额外 `id`），`first_letter`、`shop_id` 由系统处理。
4. 删除不可恢复，且会同时清理 Tag 与商品的关联关系。
5. 删除的 ID 必须真实存在，否则返回删除失败。

# 图片管理 (Base Images)

> 子文档目录：`docs/base-images/`。
> 通用图片上传/列表/删除接口，用于商品图、专辑图、博客图、广告图等站内图片资源管理。

## API 一览

| 操作 | 路径 | 方法 | 文档 |
|------|------|:---:|------|
| 上传图片 | `/api/skill/base-image/upload` | POST | [upload](./base-images/upload.md) |
| 图片列表 | `/api/skill/base-image/get-image-list` | GET | [list](./base-images/list.md) |
| 删除图片 | `/api/skill/base-image/delete-images` | POST | [delete](./base-images/delete.md) |

## 使用流程

1. **上传**：调用 [upload](./base-images/upload.md) 上传图片，得到图片路径；
2. **列表**：调用 [list](./base-images/list.md) 分页获取图片，得到图片 id；
3. **删除**：调用 [delete](./base-images/delete.md) 按 id 批量删除（不可恢复）。

## 注意

1. 删除不可恢复；不存在的图片 ID 可能返回 `code:100403003`。
2. 上传接口返回无图片 ID，如需删除需先通过 list 获取 id 再调用 delete。

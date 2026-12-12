# 文件上传助手 (FileUpload)

> 子文档目录：`docs/fileupload/`。
> 插件：Addons Fileupload — 上传图片/pdf/doc 等文件并获取 URL 链接。

## 概念

上传文件（multipart/form-data），上传后得到 path（相对路径），通过站点 api_base_url 拼接得到完整 URL。

**支持格式**：图片（gif/jpg/png/webp/ico）、文档（doc/docx/xls/xlsx/csv/txt/pdf）、音频（mp3）、视频（MP4/mov）、压缩包（zip）。

## 使用流程

```
上传：upload（--form files@本地文件）→ list（获取哈希名与path）
管理：list（分页/type过滤）→ delete（按id删除，不可恢复）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-fileupload/list` | GET | [list](./fileupload/list.md) |
| 上传 | `/api/skill/addons-fileupload/upload` | POST | [upload](./fileupload/upload.md) |
| 删除 | `/api/skill/addons-fileupload/delete` | POST | [delete](./fileupload/delete.md) |

## 注意事项

1. 上传只需 multipart 字段 `files`；文件名会被系统重命名为哈希名。
2. `path` 非 http 开头时，用站点 api_base_url 拼接完整 URL。
3. 删除不可恢复；`id` 缺失/不存在 → `103701002`。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

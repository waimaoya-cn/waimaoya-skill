# 下载文件（基础）

下载文件管理是商品说明文件等场景的通用基础能力：上传、列表、类型、删除。

## API 一览

| 操作 | 路径 | 方法 | 详细文档 |
|------|------|------|----------|
| 下载文件-列表 | `/api/skill/base-download/list` | GET | [list.md](./base-download/list.md) |
| 文件-类型 | `/api/skill/base-download/get-file-types` | GET | [types.md](./base-download/types.md) |
| 下载文件-上传文件 | `/api/skill/base-download/upload` | POST | [upload.md](./base-download/upload.md) |
| 下载文件-删除文件 | `/api/skill/base-download/delete` | POST | ⚠️ | [delete.md](./base-download/delete.md) |

---

## 典型流程

```
# ① 查询文件类型（得到 type_code，用于列表过滤）
node scripts/proxy/api-call.js GET /api/skill/base-download/get-file-types

# ② 上传本地文件（multipart，--form 直接传文件路径）
node scripts/proxy/api-call.js POST /api/skill/base-download/upload --form <本地文件路径>

# ③ 列表查询（可带 type/pageNum/pageSize）
node scripts/proxy/api-call.js GET "/api/skill/base-download/list?type=4&pageNum=1&pageSize=10"

# ④ 删除文件（id 来自列表）
'{"id":68286}' | node scripts/proxy/api-call.js POST /api/skill/base-download/delete
```

## 重要约束

1. 上传接口是 **multipart/form-data**，必须用 `--form` 传文件，不能用 JSON body。
2. 上传/列表返回的 `path` 若不以 `http` 开头，需通过 [网站基础 URL](./shop-info/site_base_url.md) 的 `attachment_url` 拼接成完整访问地址。
3. 列表的 `type` 参数与返回的 `type` 字段，均对应 [文件-类型](./base-download/types.md) 返回的 `type_code`（如 `4` = excel）。
4. 删除不可恢复，`id` 必须来自列表接口。
5. GET 简单 ASCII 参数可直接拼 URL（多参数用引号包裹）；含中文/特殊字符时用 `--query` 文件。

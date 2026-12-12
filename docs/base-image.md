# 图片管理（基础）

图片上传和列表是商品、专辑、博客等多个模块的共享基础能力。

## API 一览

| 操作 | 路径 | 方法 | 详细文档 |
|------|------|------|----------|
| 图片列表 | `/api/skill/base-image/get-image-list` | GET | [image-list.md](./base-images/list.md) |
| 上传图片 | `/api/skill/base-image/upload` | POST | [image-upload.md](./base-images/upload.md) |
| 删除图片 | `/api/skill/base-image/delete-images` | POST | ⚠️ | [image-delete.md](./base-images/delete.md) |

---

## 1. 图片列表

`GET /api/skill/base-image/get-image-list` — [详细文档](./base-images/list.md)

**何时用**：查找已上传的图片、获取图片 `path` 用于商品/专辑等业务。

查询参数：`pageNum` `pageSize` `group_type` `begin_at` `end_at`（全部选填）

`group_type` 枚举：`product` / `category` / `blog_article` / `editor` / `diy` / `common` / `customer_upload` / `file_upload`（不传或传入无效值时按 `product` 处理）

返回分页列表，每项含 `id` `name` `path` `group_type` `width` `height` `ratio`。同时返回系统配置 `upload_img_max_size` 和 `upload_img_allow_types`。

```
node scripts/proxy/api-call.js GET "/api/skill/base-image/get-image-list?pageNum=1&pageSize=10&group_type=product"
```

> 多参数用引号包裹整个 URL；参数含中文/特殊字符时用 `--query` 文件（自动编码）。

---

## 2. 上传图片

`POST /api/skill/base-image/upload` — [详细文档](./base-images/upload.md)

**何时用**：商品创建/更新前先上传图片获取 `path`；专辑、博客、装修等模块需要上传图片时。

两种方式二选一：
- 方式一（本地图片）：必填 `image_base64encode`（纯 base64，**不带** `data:image/png;base64,` 前缀）、`image_name`（含扩展名如 `test.jpg`）
- 方式二（在线图片 URL）：必填 `img_url`（完整 URL，如 `https://example.com/images/photo.jpg`）；**URL 一律用方式二，禁止先下载到本地再 base64 上传（非常慢）**

选填：`group_type`（见上方枚举表，不传或无效按 `product` 处理）

支持的格式：`jpg` `gif` `png` `webp` `avif`

返回的 `data.path` 为核心字段，供后续业务 API 使用。`data.image_base_url` + `data.path` 拼接可得完整图片访问地址。

```bash
# 方式一：本地图片（base64 写入临时 JSON 文件，避免 shell 引号/长度问题）
node scripts/proxy/api-call.js POST /api/skill/base-image/upload --data temp/body.json
# temp/body.json: {"image_base64encode":"iVBORw0KGgo...","image_name":"product.jpg"}
```

```bash
# 方式二：在线图片 URL 直接上传（URL 图片来源一律用此方式，禁止先下载后上传）
node scripts/proxy/api-call.js POST /api/skill/base-image/upload --data temp/body.json
# temp/body.json: {"img_url":"https://example.com/images/photo.jpg"}
```

⚠️ **Windows PowerShell**：由于 shell 对双引号的处理差异，base64 图片上传建议先写入临时 JSON 文件，再通过 Node 脚本读取文件调用 API，避免 shell 转义导致的 JSON 解析失败。

```powershell
# Windows PowerShell 兼容方式（base64 较长时推荐）
node -e "const api=require('./scripts/base/api-client');const fs=require('fs');const b=JSON.parse(fs.readFileSync('body.json','utf8'));api.post('/api/skill/base-image/upload',b).then(r=>console.log(JSON.stringify(r)))"
```

---
## 3. 典型工作流

以商品创建为例：

```
# ① 上传图片（本地图片：方式一 base64）
node scripts/proxy/api-call.js POST /api/skill/base-image/upload --data temp/body.json
# temp/body.json: {"image_base64encode":"...","image_name":"product.jpg"}
# → data.path = "/product/15/image/2026/05/05/abc123.jpg"
# 若图片来源是在线 URL：用方式二 img_url 直传（禁止先下载后上传）
# temp/body.json: {"img_url":"https://example.com/images/photo.jpg"}

# ② 用 path 创建商品
node scripts/proxy/api-call.js POST /api/skill/product/create --data temp/body.json
# temp/body.json: {"product":{"title":"新品","body_html":"<p>描述</p>","type":1},"images":[{"src":"/product/15/image/2026/05/05/abc123.jpg","position":1}],"variants":[{"price":"99.00","qty":100,"weight":"1","weight_unit":"kg"}]}
```

---

## 4. 重要约束

1. 两种方式二选一：本地图片→方式一（`image_base64encode`+`image_name`）；**在线图片 URL→方式二（`img_url`），禁止先下载后上传（慢）**
2. 若同时传 `img_url` 与 base64 参数，以 `img_url` 为准
3. `image_base64encode` 只传纯 base64 字符串，不要带 data URI 前缀
4. `image_name` 必须包含正确的文件扩展名
5. `group_type` 必须从枚举值中选择
6. 上传成功后服务端会重命名，返回的 `name` 可能与传入不同
7. 完整图片 URL = `data.image_base_url` + `data.path`

---

## 5. 删除图片

`POST /api/skill/base-image/delete-images` — [详细文档](./base-images/delete.md)

**何时用**：清理不再使用的图片，支持批量删除。

必填：`image_ids`（int[]，图片 ID 数组）

```bash
'{"image_ids":[46564,46563]}' | node scripts/proxy/api-call.js POST /api/skill/base-image/delete-images
```

> ⚠️ 图片 ID 从 [图片-列表](./base-images/list.md) 获取；**上传接口不返回 ID**。流程：上传 → 列表（按 path 找 id）→ 删除。

> ⚠️ 删除不可恢复。不存在的 ID 可能返回 `code: 100403003`（图片不存在）。

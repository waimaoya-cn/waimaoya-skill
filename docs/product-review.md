# 商品评论 (Product Review)

商品维度的评论管理：CRUD + 发布/精选/点赞/回复/汇总展示。

> 评论的**全局配置**（自动发布、Verified Purchase、百分比展示等）在 [系统配置 > 商品评论配置-获取](./system-settings/review_get.md)。
> CSV 批量导入见下方「CSV 导入」节。

## API 一览

### 评论 CRUD

| 操作 | 路径 | 方法 | 文档 |
|------|------|------|------|
| 评论列表 | `/api/skill/product-review/get-review-list` | GET | [review-list.md](./product-review/review-list.md) |
| 评论详情 | `/api/skill/product-review/get-review-info` | GET | [review-info.md](./product-review/review-info.md) |
| 创建评论 | `/api/skill/product-review/add-review` | POST | [review-create.md](./product-review/review-create.md) |
| 更新评论 | `/api/skill/product-review/update-review` | POST | [review-update.md](./product-review/review-update.md) |
| 删除评论 | `/api/skill/product-review/delete-review` | POST | [review-delete.md](./product-review/review-delete.md) |
| 商品评论列表 | `/api/skill/product-review/get-product-review-list` | GET | [review-product-list.md](./product-review/review-product-list.md) |

### 评论操作

| 操作 | 路径 | 方法 | 文档 |
|------|------|------|------|
| 发布/取消发布 | `/api/skill/product-review/change-review-status` | POST | [review-publish.md](./product-review/review-publish.md) |
| 随机点赞 | `/api/skill/product-review/review-random-likes` | POST | [review-random-likes.md](./product-review/review-random-likes.md) |
| 商家回复 | `/api/skill/product-review/reply-review` | POST | [review-reply.md](./product-review/review-reply.md) |
| 设置精选 | `/api/skill/product-review/change-review-feature` | POST | [review-feature.md](./product-review/review-feature.md) |
| 汇总页展示 | `/api/skill/product-review/change-show-in-review-page-all` | POST | [review-show-page-all.md](./product-review/review-show-page-all.md) |

> ⚠️ **更新评论为全量更新**，15 个字段全部必填。需先调 [详情](./product-review/review-info.md) 获取当前数据，修改后再全量提交。

## 参数名对照 ⚠️

评论 ID  不同 API 中**名称不同**，混用会失败：

| 参数名 | 用于 | 值来源 |
|--------|------|--------|
| `id` | 详情 / 更新 / 列表返回字段 | 列表/详情的返回数据 |
| `review_id` | 发布状态 / 回复 / 精选 / 汇总页显示 | 取自列表返回的 `id` 值 |
| `review_ids` | 随机点赞 / 删除（数组） | 取自列表返回的 `id` 值 |

## 典型场景

| 场景 | 步骤 |
|------|------|
| 给新品刷好评 | 1. `create` 评论（返回空数组，不返 ID）→ 2. `list` 按 `product_id` 找回评论 ID → 3. 用找回的 `id` 值填 `review_id` 调 `publish` → 4. 用 `review_ids` 调 `random_likes` |
| 批量精选高星评论 | 1. `list` 筛选 `star=5` → 2. 取每条评论的 `id` 值作为 `review_id` 调 `feature` |
| 查看某商品评分汇总 | 1. `product_list` 传 `product_id` → 读 `review_summary.review_published_star` |
| 回复用户评论 | 1. `list` 找到目标评论 → 2. 用其 `id` 值填 `review_id` 调 `reply` |

## 注意事项

1. `star` 取值范围 1~5，整数
2. 创建/更新评论的 `images[].src` 需先通过 [图片上传 API](./base-image.md) 获取路径
3. 创建评论成功后仅返 `data: []`，不返回评论 ID；需通过 `list` 找回
4. 列表返回的 `product` 可能为 `null`（商品被删），`images[].width/height/ratio` 旧数据可能为空字符串
5. 随机点赞 `min_likes_count` ≤ `max_likes_count`，每条独立随机

## 状态枚举

| 值 | 含义 |
|:--:|------|
| `1` | 审核通过 / 前台可见 / 已发布 |
| `2` | 未审核 / 前台隐藏 / 已取消发布 |

## CSV 导入

批量导入评论，三段式流程：**检测 → 确认 → 导入**。

### 表格格式

- 2 行表头（第1行中文 + 第2行英文），数据从第 3 行开始
- `product_id` 和 `product_handle` 至少一列有值（优先用 `product_id`，`handle` 会自动查 ID）
- `images` 列是逗号分隔的图片 URL，整列用双引号包裹

**列对照 (col 0~12):**

| # | 英文表头 | 必填 | 说明 |
|:--:|------|:--:|------|
| 0 | `product_id` | ① | 商品ID，与 handle 二选一 |
| 1 | `product_handle` | ① | 商品Handle，与 ID 二选一 |
| 2 | `status` | | 1=发布 2=不发布，默认 1 |
| 3 | `review_content` | ✔️ | 评论内容 |
| 4 | `star` | ✔️ | 评星 1~5 |
| 5 | `person_name` | ✔️ | 评论人名 |
| 6 | `email` | | 邮箱 |
| 7 | `likes_count` | | 点赞数，默认 0 |
| 8 | `reviewed_at` | | 评论时间 `YYYY-MM-DD HH:mm` |
| 9 | `reply_content` | | 回复内容 |
| 10 | `replyed_at` | | 回复时间 `YYYY-MM-DD HH:mm` |
| 11 | `language_code` | | 语言简码，如 `en` |
| 12 | `images` | | 图片 URL，逗号分隔 |

> ①: product_id 和 product_handle 至少一列有值。仅 handle 时自动调用商品列表 API 查 ID。

不支持字段（需后续 API 操作）：`is_feature`（精选）、`verified_purchase`（已验证购买）。

### 流程

```bash
# 1. 检测格式 + 数据校验
node scripts/review-csv-import/detect.js <CSV文件>

# 2. 确认分析结果后执行导入
node scripts/review-csv-import/import.js <CSV文件> [选项]

# dry-run（不实际调用 API，只生成 JSON）
node scripts/review-csv-import/import.js <CSV文件> --dry-run
```

### 选项

| 选项 | 说明 |
|------|------|
| `--max=N` | 只导入前 N 条 |
| `--skip=N` | 跳过前 N 条 |
| `--dry-run` | 只构建 JSON，不调用 API |
| `--use-network-images` | 不上传图片，直接用 CSV 中的原始 URL |
| `--img-concurrency=N` | 图片上传并发数（默认 5） |
| `--img-retries=N` | 图片下载重试次数（默认 3） |
| `--import-concurrency=N` | 评论导入并发数（默认 3） |
| `--skip-validation` | 跳过数据校验 |

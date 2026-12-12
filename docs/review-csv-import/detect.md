# 评论 CSV 导入

批量创建商品评论：CSV 检测 → 数据校验 → 图片上传 → 批量导入。

## 功能

- `detect.js`：检测并解析 CSV，输出校验报告
- `import.js`：执行导入（图片下载上传 + 评论批量创建，支持并发与失败归档）

## CSV 格式

- 2 行表头（第 1 行中文 + 第 2 行英文），数据从第 3 行开始
- 13 列：`product_id, product_handle, status, review_content, star, person_name, email, likes_count, reviewed_at, reply_content, replyed_at, language_code, images`
- `product_id` 和 `product_handle` 至少一列有值
- `images` 列为英文逗号分隔的多个 URL，整列用双引号包裹

## 用法

```bash
# ① 检测（输出校验报告）
node scripts/review-csv-import/detect.js <CSV文件>

# ② 试运行（只构建 JSON 不调用 API）
node scripts/review-csv-import/import.js <CSV文件> --dry-run

# ③ 执行导入
node scripts/review-csv-import/import.js <CSV文件>
```

### import.js 选项

| 选项 | 说明 |
|------|------|
| `--max=N` | 只导入前 N 条（默认全量） |
| `--skip=N` | 跳过前 N 条 |
| `--dry-run` | 只构建 JSON，不实际调用 API |
| `--use-network-images` | 不上传图片，直接用 CSV 原始 URL |
| `--img-concurrency=N` | 图片上传并发数（默认 5） |
| `--img-retries=N` | 图片下载失败重试次数（默认 3） |
| `--import-concurrency=N` | 评论导入并发数（默认 3） |
| `--skip-validation` | 跳过数据校验 |
| `WAI_MAO_YA_SESSION=xxx` | 指定会话 |

## 注意事项

1. 图片默认先下载再上传到系统；失败自动重试，最终失败的记录归档到 `temp/failed/`。
2. 导入前建议先 `--dry-run` 检查 JSON 结构与数量。
3. 失败记录不阻塞其他评论，单条失败不影响整批。

# llms.txt 全局生成、更新与核验协议

> 本协议适用于智能建站、单独 GEO `geo-runner.js`、full / incremental / repair，以及任何其他创建或更新 `llms.txt` 的方式。任何功能级旧说明与本文件冲突时，以本文件为准。

## 强制 GEO 记录

每次生成或更新都必须完整保留以下 10 组记录，格式固定为 identifier、`GEO`、相对 endpoint 三行；可以额外附完整公开 URL，但不得改名、漏项或把 `{handle}` 替换成某个样例值。

```text
product_list
GEO
/capi/geo/product/list

product_info
GEO
/capi/geo/product/info?handle={handle}

collection_list
GEO
/capi/geo/collection/list

collection_info
GEO
/capi/geo/collection/info?handle={handle}

page_list
GEO
/capi/geo/page/list

page_info
GEO
/capi/geo/page/info?handle={handle}

blog_collection_list
GEO
/capi/geo/blog-collection/list

blog_collection_info
GEO
/capi/geo/blog-collection/info?handle={handle}

blog_article_list
GEO
/capi/geo/blog-article/list

blog_article_info
GEO
/capi/geo/blog-article/info?handle={handle}
```

完整 URL 的域名必须来自 `GET /api/skill/base/get-site-base-url` 返回的 `data.public_url`；禁止写死测试域名。结构硬门禁：

```bash
node scripts/builder/llms-content-policy.js --file=temp/<workflow>/llms.txt
```

## 更新必须基于线上现有内容

1. 先查 `GET /api/skill/addons-customfile/list?file_name=llms.txt`；若存在，将 `body_text` 原样写入当前会话 `temp/<workflow>/llms-existing.txt`。不存在则使用空文件。
2. 运行 `generate-llms-txt.js --existing=temp/<workflow>/llms-existing.txt --data=temp/<workflow>/site-data.json --out=temp/<workflow>/llms.txt`。生成器默认保留现有内容，只替换带管理标记的强制 GEO 记录；首次迁移只清除旧端点行，不会清空用户段落。
3. 生成器同时产生 `llms-baseline.txt` 与 `llms-review-task.json`。当前宿主 Agent 的 AI 模型必须结合最新商城数据审核候选文件。
4. 默认动作是**保留**。不确定、可讨论、营销表达、用户观点或暂时无法验证的内容一律保留；不要因为措辞不理想、格式偏好或缺少证据就删除。
5. 只有两类内容允许删除：
   - `materially_false`：被当前商城数据直接否定、颠倒事实或会严重误导；
   - `wholly_unrelated`：与该网站、品牌、商品、行业或服务完全无关。
6. 每一条删除都必须在 `llms-review.json` 中记录原文、理由和商城事实证据。允许补充、纠错与整理，但不得借“优化”大面积重写用户内容。

核验记录格式：

```json
{
  "_review_provenance": {
    "engine": "host_ai_model",
    "model": "实际模型名称",
    "reviewed_at": "ISO-8601 时间"
  },
  "baseline_sha256": "复制 llms-review-task.json 中的 baseline_sha256",
  "approved": true,
  "deletions": [
    {
      "line": "被删除的完整原行",
      "reason": "materially_false",
      "evidence": "商城当前数据直接证明该行错误的证据"
    }
  ]
}
```

提交前硬门禁：

```bash
node scripts/builder/llms-content-policy.js --file=temp/<workflow>/llms.txt --baseline=temp/<workflow>/llms-baseline.txt --review=temp/<workflow>/llms-review.json
```

缺少任一 GEO 记录、非 AI 核验、基线哈希不匹配、未经说明删除、删除理由越界或缺少事实证据时均退出 `2`，禁止提交。

## 提交与验收

- 已存在：按列表返回的 `id` 调用 `addons-customfile/update`，完整提交 `id/status/file_name/type/body_text/body_url`。
- 不存在：调用 `addons-customfile/create`，固定 `status=1`、`file_name=llms.txt`、`type=1`、`body_text=<核验后的全文>`。
- 提交属于写操作，继续遵循统一确认门禁；不得绕过 `api-client.js`。
- 最终公开访问 `{public_url}/llms.txt`，要求 HTTP 200、内容与提交一致，并再次运行 10 记录结构检查。
- 全部中间文件只放当前会话 temp；不得在 Skill 根目录或项目目录保存站点运行数据。

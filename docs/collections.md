# 商品专辑 (Collection)

## 脚本

| 脚本 | 说明 |
|------|------|
| `scripts/collection/create.js` | 创建专辑（AI 图片 + SEO 一步完成） |

> **描述格式强制（rules #114，v6.67）**：`body_html` 仅允许 `<div>`/`<p>` 段落标签，剥离标签后文字长度 ≤500，禁止 ul/li/h2 等其他标签；创建/更新前用 `node scripts/collection/description-rule.js <collection_id...>` 校验，违者 exit 2。
| `scripts/collection/batch-collection.js` | **批量工具**：创建/更新/添加商品，一次执行多个任务 |

---

## 工作流：批量创建/更新/添加商品

> 文档：[workflow-collection-batch.md](./collections/workflow-collection-batch.md)

**二段式提交**（铁律）：

```
Phase 1: Agent 提取语言 → 解析 #N → 翻译不一致字段 → 补全缺失 meta_* → 检查 → 确认清单 → 等用户说"执行"
Phase 2: 构造 tasks.json（gen_seo=false）→ node scripts/collection/batch-collection.js --file temp/_tasks.json → 汇总
Phase 3: 统一询问缓存刷新
```

**三种 action**：`create`（新建专辑 + 可选添加商品）、`update`（更新已有专辑字段 + 可选添加商品）、`add_only`（仅给已有专辑追加商品）。

**调用示例**：

```bash
node scripts/collection/batch-collection.js --file temp/_tasks.json
```

**⚠️ 易错点**：
- Phase 1 未确认禁止进入 Phase 2（二段式铁律）
- 语言一致性铁律：声明语言后 title/body_html 必须是目标语言，不是则 Agent 先翻译
- 缺失字段必须补全：body_html / meta_* 没填的 Agent 自动生成
- Phase 1 已补全字段，tasks JSON 中 `gen_seo` 传 `false` 避免重复覆盖
- 全部任务完成后统一询问缓存刷新，禁止逐个任务询问
- `product/list` 和 `collection/info` 是 GET 接口，参数用 query string，POST body 会失效
- `update-collect-product` 的删除参数是 `del_product_ids`，不是 `delete_product_ids`
- `collection/create` 无 `description` 字段，描述内容走 `body_html`

---

## API 速查

| 操作 | 接口路径 | 传参方式 | 文档 |
|------|----------|----------|------|
| 列表 | `/api/skill/product-collection/list` | query string | [collection-list.md](./collections/list.md) |
| 详情 | `/api/skill/product-collection/info` | query string | [collection-info.md](./collections/info.md) |
| 创建 | `/api/skill/product-collection/create` | JSON body | [collection-create.md](./collections/create.md) |
| 更新 | `/api/skill/product-collection/update` | JSON body | [collection-update.md](./collections/update.md) |
| 删除 | `/api/skill/product-collection/delete` | JSON body (`ids` 数组) | [collection-delete.md](./collections/delete.md) |
| 商品列表 | `/api/skill/product-collection/get-collect-product-list` | query string | [collection-get-product-list.md](./collections/get_products.md) |
| 批量增删商品 | `/api/skill/product-collection/update-collect-product` | JSON body | [collection-update-products.md](./collections/update_products.md) |
| 解绑单商品 | `/api/skill/product-collection/unbind-collect-product` | JSON body | [collection-unbind-product.md](./collections/unbind_product.md) |
| 置顶 | `/api/skill/product-collection/set-product-top` | JSON body | [collection-set-top.md](./collections/set_top.md) |
| 取消置顶 | `/api/skill/product-collection/unset-product-top` | JSON body | [collection-unset-top.md](./collections/unset_top.md) |
| 筛选器-全部属性 | `/api/skill/product-collection/get-all-filter-attr` | GET | [filter-all.md](./collections/filter-all.md) |
| 筛选器-当前属性 | `/api/skill/product-collection/get-current-filter-attr` | GET | [filter-current.md](./collections/filter-current.md) |
| 筛选器-保存属性 | `/api/skill/product-collection/set-current-filter-attr` | POST | [filter-save.md](./collections/filter-save.md) |

**通用调用方式**：

```bash
# GET（query string）
node scripts/proxy/api-call.js GET "/api/skill/product-collection/list?pageNum=1&type=1"

# POST（短 JSON，stdin 管道，不建临时文件）
'{"id":363,"title":"..."}' | node scripts/proxy/api-call.js POST /api/skill/product-collection/update

# POST（长 JSON 或含中文，--data 文件）
node scripts/proxy/api-call.js POST /api/skill/product-collection/update --data body.json
```

---

## 相关链接

| 内容 | 文档 |
|------|------|
| 专辑批量创建/更新/添加商品 | [workflow-collection-batch.md](./collections/workflow-collection-batch.md) |
| 专辑翻译 | [workflow-product-collection-translate.md](./language/workflow-product-collection-translate.md) |

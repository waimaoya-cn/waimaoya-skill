# 自定义页面 (Page / 单页面 / Page页)

## 内容模式

> 🚨 **创建默认铁律**：用户未明确指定“自定义页面内容部分使用模板装修”时，必须直接生成 HTML 写入 `body_html`，并使用 `description_json_status=2`。页面重要性、智能建站、示例模板或 Agent 自动判断都不能触发装修模式。只有用户明确指定后，才记录会话证据并进入页面 DIY 工作流。

| `description_json_status` | 模式 | body_html 来源 | 工作流 |
|---|---|---|---|
| `2` | 富文本 | 直接填写 HTML | 直接调 page API |
| `1` | 装修卡片 | 通过 `get-liquid-html` 渲染 | **[workflow-page-diy.md](./page/workflow-page-diy.md)** · [配置指南](./page/page-diy-config.md) · [陷阱表](./page/page-diy-gotchas.md) · [卡片参考](./page/page-diy-cards.md) |

模板装修例外的证据命令：

```bash
node scripts/base/content-mode-choice.js record --entity=page --instruction-file=temp/user-template-instruction.txt
```

证据只写入 Skill 外部、当前会话隔离的 temp。无证据向 `page/create` 提交模板 JSON 会被统一 API 客户端阻断。

## 前台商城 URL

页面创建后，在店铺前台通过以下 URL 访问：

```
{店铺域名}/pages/{handle}
```

| 组成部分 | 示例 | 说明 |
|---------|------|------|
| 店铺域名 | `https://your-domain.com` | 从 init API 获取，或从配置中读取 |
| `/pages/` | `/pages/` | 固定路径前缀 |
| handle | `summer-beach-beauty` | 创建时自动生成（基于标题），也可手动指定 |

完整示例：

```
https://your-domain.com/pages/summer-beach-beauty
```

### 查看保存后的效果

Mirox/Birox 等新架构模版通过 [渲染预览流程](theme/page-cache-gate.md) 检查。每次访问页面、重新验收或切换视口重测前运行：

```bash
node scripts/theme/preview-url.js --path=/pages/<实际handle>
```

生成器自动领取凭证并添加新随机 key；浏览器使用返回的 `preview_url`，核对实际页面 `active` 和本次 key。页面、商品等业务内容缓存仍走原来的自动刷新，凭证只绕过两类模版渲染缓存。Vue 模版沿用原流程，不强制领取该凭证。
对用户提供的正式页面链接仍是 `/pages/{handle}`；不把凭证加入页面内容、导航、报告或公开链接。

## 字段长度限制

| 字段 | 最大长度 | 说明 |
|------|----------|------|
| `title` | 190 字符 | 超出会被截断 |
| `meta_title` | 200 字符 | 超出会被截断 |
| `meta_keywords` | 200 字符 | 超出会报 SQL 错误 |

> ⚠️ 创建/更新页面时，`title`、`meta_title`、`meta_keywords` 超过上述限制会导致截断或数据库错误。

## API 速查

全部使用通用代理，无需独立脚本。

| 操作 | 接口路径 | 文档 |
|------|----------|------|
| 列表 | `/api/skill/page/list` (query string) | [page-list.md](./page/api/page-list.md) |
| 详情 | `/api/skill/page/info` (query string) | [page-info.md](./page/api/page-info.md) |
| 创建 | `/api/skill/page/create` (JSON body) | [page-create.md](./page/api/page-create.md) |
| 更新 | `/api/skill/page/update` (JSON body) | [page-update.md](./page/api/page-update.md) |
| 删除 | `/api/skill/page/delete` (JSON body) | [page-delete.md](./page/api/page-delete.md) |

### 传参方式

- **query string** 拼在 URL 上：`POST "/api/skill/page/list?pageNum=1&title=about"`
- **JSON body**：短 body 用 stdin 管道 `'{"title":"About","body_html":"<p>...</p>"}' | node scripts/proxy/api-call.js POST /api/skill/page/create`；长 body 或含中文用 `--data` 文件

### 模板布局

创建/更新时的 `template_type` 可选值通过 [模板布局 API](./shop-info/template_types.md) 获取：

```bash
node scripts/proxy/api-call.js POST "/api/skill/base/get-template-types?page_type=page"
```

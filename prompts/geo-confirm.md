# GEO 二段式确认单（铁律 + 硬门禁 · v7.9 简化版）

> 展示给用户前先运行 `node scripts/geo/geo-confirm.js --show` 获取实时数据。
> 阶段一信息 5 项与确认点 7 项**缺一不可**；确认点 2/3/4 必须逐一展示 5 个等级选项（含语义）；用户确认后写入 answers.json，再用 `geo-confirm.js --make` 生成 geo-confirm.json，最后 `--mark geo-confirm done`。

## 阶段一信息（5 项，必展示）

1. GEO 状态（get-geo-status；未开启时确认点必须含“开启 GEO”）
2. 数据汇总：范围内商品/专辑/页面/博客数量与画像（行业/品类分布、数据完整度、快照）
3. 调研方案：类别数（≤20）、全店 4–8 个高质量同行独立站、每站 10 页（去重后计）、并发 crawler 4–8、预计 5–8 分钟（硬上限 10 分钟，超时强制停止降级）
4. 商品优化影响：仅商品更新 title/body_html/meta_title/meta_keywords/meta_description；handle 同步时旧 URL 失效且不创建重定向
5. 信任信号覆盖矩阵（trust-data.json）：六类信号哪些有源、哪些 absent

## 确认点（7 项，逐项落盘；未选择用默认值）

| # | 确认点 | 子项 | 默认 |
|---|--------|------|------|
| 1 | 处理范围 | all(全站五类)/products(仅商品)/entities(仅专辑+页面+博客)/custom(指定清单) | all |
| 2 | 商品标题等级 | **5 个选项必须逐一展示（见等级表）** | 5 完全重新生成 |
| 3 | 商品描述等级 | **5 个选项必须逐一展示（见等级表）** | 5 完全重新生成 |
| 4 | 商品 Meta 等级 | **5 个选项必须逐一展示（见等级表）**，作用于 meta_title/meta_keywords/meta_description | 5 完全重新生成 |
| 5 | 并发数 | geo / read / crawler / api | 5 / 10 / 8 / 5 |
| 6 | GEO 未开启时是否开启 | true / false | true |
| 7 | 调研预算 | default / 自定义 | default |

### 等级表（确认点 2/3/4 共用）

| 等级 | 名称 | 语义 |
|------|------|------|
| 1 | 完全不改动 | 该部分商品数据不做任何修改（包括空值）；GEO 数据照常生成保存 |
| 2 | 不改动保持原状（空值自动填） | 该部分字段有值则不动；为空则 AI 生成填写 |
| 3 | 微调 | 尽量保留原标题/描述，结合 GEO 微调；**原有关键词必须保留** |
| 4 | 中度优化 | 基于标题+GEO 整体专业优化，生成 SEO 长尾并融合 GEO |
| 5 | 完全重新生成（默认） | 基于 GEO+SEO 长尾完全重写该部分 |

### handle（默认项，不强制选择）

- 默认 **sync（标题改动后同步更新 handle）**——不创建 URL 重定向，旧 URL 失效；如需保留原 URL 可选 keep。
- 未选择 → 按默认 sync 执行；选择 keep → `handle_choice: "keep"`。

## answers.json 结构（--make 校验）

```json
{
  "scope": "all",
  "title_level": 5,
  "body_level": 5,
  "meta_level": 5,
  "handle_choice": "sync",
  "concurrency": {
    "geo": 5,
    "read": 10,
    "crawler": 8,
    "api": 5
  },
  "enable_geo": true,
  "research_budget": "default",
  "user_confirmed": true,
  "user_reply": "用户原始回复（留档）"
}
```

## 硬门禁

- 确认单展示缺任一项/子项（含确认点 2/3/4 的 5 个等级选项）→ 工作流不执行。
- title_level / body_level / meta_level 缺一或越界（非 1–5）→ `--make`/`--validate` exit 4。
- handle_choice 若填写必须为 sync / keep；缺省自动补 sync（不再强制选择）。
- concurrency 四项（geo/read/crawler/api）缺一或非正整数 → exit 4。
- geo-confirm.json 无效/缺失 → geo-runner 拒绝写任务（exit 3）。
- AI 不得替用户代答任一确认点，不得在无确认时标记写任务。

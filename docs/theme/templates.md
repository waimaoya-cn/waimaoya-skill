# Templates — 页面内容

模板文件定义各页面的内容区域卡片配置，存放在 `templates/` 目录。

## 文件与页面对应

| 文件 | 对应页面 | 是否可装修 |
|------|----------|-----------|
| `templates/home.json` | 首页 | ✅ 可自由添加/删除/排序 section |
| `templates/collection.json` | 商品专辑页 | ⚠️ 固定 2 section + 可选 |
| `templates/product.json` | 商品详情页 | ⚠️ 固定 4 section + 可选 |
| `templates/page.json` | 自定义页面 | ✅ 可自由添加/删除/排序 section |
| `templates/page.{handle}.json` | 特定自定义页面（如 about-us） | ⚠️ 含固定 page 入口 section |
| `templates/search.json` | 搜索页 | ✅ |
| `templates/blog.json` | 博客文章页 | ✅ |
| `templates/customers/xxx.json` | 客户相关页面 | ⚠️ 固定 |
| `templates/404.json` | 404 页面 | ✅ |
| `templates/cart.json` | 购物车页面 | ⚠️ 固定 |

## Section 可删除性判断

**核心规则**：调用 [get-add-sections](./api/get-add-sections.md) API，返回的 `section_arr` 包含所有可添加的 section type。

```
页面中存在的 section type
  ├─ 在 section_arr 中? ──是──→ 可添加 → 可删除
  └─ 不在 section_arr 中? ──→ 页面专有卡片 → ❌ 不可删除
```

```bash
# 查首页内容区可添加的 section
'{"theme_id":"832","sections_type":"content_for_layout","page_type":"home"}' | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-diy-navigation-add-sections

# 查商品详情页内容区可添加的 section
'{"theme_id":"832","sections_type":"content_for_layout","page_type":"product"}' | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-diy-navigation-add-sections
```

**首页**：所有 section 都可删除（都在 `section_arr` 中）。

**商品详情页**：`main-product`（key=`main`）和 `product-details-tabs`（key=`product-details-tabs`）不在 `section_arr` 中 → 不可删除。

**专辑详情页**：`main-collection-page-header` 和 `main-collection-product-grid` 不在 `section_arr` 中 → 不可删除。

## 每页面的固定 Section

某些页面有"天生"存在的 section（系统安装时自动创建，不在 `section_arr` 中）：

### 商品详情页 (product.json)

| section type | 出现 | 用途 |
|-------------|------|------|
| `breadcrumb` | 21/24 | 面包屑导航 |
| `main-product` | 21/24 | 商品图片+信息+购买按钮。**不可删除**，无 presets |
| `main-product-details-tabs` | 21/24 | 商品描述/参数/评价 tabs |
| `product-recommendations` | 21/24 | 相关推荐商品 |
| `icon-box` | 5/24 | 可选：添加品牌卖点 |
| `collapsible-tabs` | 2/24 | 可选：FAQ 折叠面板（grove, main 用） |

> `main-product` 的 **key 固定为 `"main"`**（不是 hash 结尾），在所有主题中一致。

### 专辑页 (collection.json)

| section type | 出现 | 用途 |
|-------------|------|------|
| `main-collection-page-header` | 24/24 | 专辑 Banner/标题。**不可删除** |
| `main-collection-product-grid` | 24/24 | 商品网格+筛选/排序。**不可删除** |
| `custom-code` | 1/24 | 可选：自定义 CSS（仅 1 个主题用了） |

### 创建专辑页布局文件（collection.<key>.json，v6.36）

智能建站按大类拆分属性过滤时，每个大类对应一个专辑页布局文件：

- 首类直接用 `templates/collection.json`（专辑 `template_type=collection`）；
- 其余大类创建 `templates/collection.<key>.json`（如 `collection.backpacks.json` / `collection.sleep.json` / `collection.camp-gear.json`），通过 [增加 template 页面文件](./api/add-template-file.md) 复制生成（`source_file_name=collection`、`target_name=<key>`）；
- 专辑通过 `product-collection/update` 的 `template_type` 绑定布局（值如 `collection.backpacks`，**不带 `.json`**，可选值见 [模板 layout 布局列表](../shop-info/template_types.md)）；一级大类与其全部子孙专辑绑定同一布局值，共用同一模板文件与侧栏过滤；
- **同步铁律（rules #95，用户要求）**：模板文件创建后，后续对 `templates/collection.json` 的任何修改（装修、配置、重建 filter 等）**必须同步到所有 `collection.<key>.json`**——运行 `node scripts/builder/sync-collection-templates.js <theme_id>`（以 base 覆盖非 filter 部分、保留各布局自己的 filter 块），禁止只改 collection.json。

### 自定义页面

| 页面 | 固定入口 section | 用途 |
|------|-----------------|------|
| `page.about-us.json` | `page-about-us` | 关于我们页入口。极简，通常仅含 `{"container":"container-fluid"}` |
| `page.faqs.json` | `page-faqs` | FAQ 页入口。无 settings，内容在 blocks 中 |
| `page.find-a-store.json` | `page-find-a-store` | 门店页入口。总伴随 `empty-space` + `custom-code` |

## 文件内容

Templates 文件是 JSON 格式，记录该页面的 section 配置值：

```json
{
  "sections": {
    "main": {
      "type": "main-product",
      "settings": { ... },
      "blocks": { ... },
      "block_order": [...]
    },
    "product-details-tabs": {
      "type": "main-product-details-tabs",
      "settings": { ... },
      "blocks": { ... },
      "block_order": [...]
    }
  },
  "order": ["main", "product-details-tabs", "product-recommendations-XMZxWja1B0"]
}
```

## 页面渲染流程

1. 用户访问某页面 → 系统确定 template 文件
2. 读取 template 文件中的 `sections` 配置
3. 按 `order` 顺序逐一渲染各 section
4. 渲染结果注入 `{{ content_for_layout }}`
5. 与 layout 骨架组合成完整 HTML

## 固定 Section 的 key 约定

| section type | 自定义 key 前缀 | 示例 |
|-------------|---------------|------|
| `main-product` | 固定 `"main"` | `"main"` |
| `main-product-details-tabs` | 固定无 hash | `"product-details-tabs"` |
| `breadcrumb` | `breadcrumb-` + hash | `"breadcrumb-2rTYD5dL1x"` |
| 其他所有可添加 section | type-hash | `"slider-GaSMg0nxAV"` |

## 注意事项

- Templates 文件内容由商家**在后台模版装修中自动管理**
- 固定 section（main-product 等）不通过"添加卡片"添加，由系统自动创建
- 删除固定 section 可能导致页面功能异常
- 首页 (home.json) 是唯一完全自由编辑的模板——所有 section 都可增删改

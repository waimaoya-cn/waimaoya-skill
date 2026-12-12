# 菜单修补工作流

> 对**已有菜单树**做局部修改：改链接、改名、改层级、增删子项。
>
> **配合关系**：先用 [workflow-build.md](./workflow-build.md) 从缩进文本创建完整菜单 → 发现问题需要局部修正 → 转到本文档。本文档只修补已有菜单，不创建新实体。

## 概述

适用场景：

- 修改某个子项的 URL 挂载（改商品/专辑/页面链接）
- 修改子项名称
- 调整子项层级（升级/降级/移入移出父级）
- 增删菜单子项
- 用户对 build 创建的菜单不满意，要求局部修正

**两个工作流的关系**：

| | build 工作流 | patch 工作流 |
|---|------------|----------|
| 作用 | 从缩进文本**构建**完整菜单 | 对已有菜单做**局部修补** |
| 输入 | 缩进文本，全部从零定义 | 自然语言描述修改点 |
| 菜单结构 | 全新构建 | 在现有结构上修改 |
| 实体创建 | 可能触发新建商品/专辑/页面 | 只查已有实体，不创建 |
| 典型场景 | "按这个缩进文本给我建菜单" | "把 polo shirt 链接改为..." |
| 入口 | [workflow-build.md](./workflow-build.md) | **本文档** |

> 💡 用户 build 菜单后发现 URL 不对、层级错了 → 直接走本文档 patch，无需重新 build。

## ⚡ 铁律

> 以下铁律继承自 [workflow-build.md](./workflow-build.md)：

- **不自行增删**：只修改用户指定的内容，不擅自加 Home 或其他菜单项（继承铁律零）
- **先 info 后操作**：任何修改前必须先调 [info](./info.md) 拿到当前完整 `menu_tree_items`
- **全量提交**：[update](./update.md) 是完整替换，未包含的旧子项会被删除
- **调用 API 前先读文档确认参数名**：menu-info 用 `menu_id`，product-info 用 `id`
- **找不到实体则链接留空**，不强挂

## 工作流

```
用户提出修改需求
    ↓
Step 1: 解析需求 → 提取修改指令
    ↓
Step 2: info 获取当前 menu_tree_items
    ↓
Step 3: 执行各个修改（查实体 → 改字段）
    ↓
Step 4: clean 掉后端字段 + 全量 update
    ↓
Step 5: info 验证 → 展示结果
```

---

## Step 1：解析用户需求

用户修改指令通常分以下类型：

| 指令类型 | 用户说法示例 | 需要做的事 |
|----------|-------------|-----------|
| **改 URL** | "把 women dress 链接改成商品ID 7050" | 查 product-info(id=7050) → 更新 url_type/url_value/object_id/object_title |
| **改固定链接** | "my test dress 加入 Contacts" | 设 url_type=9, url_value="/contacts" |
| **改层级** | "把 my test dress 改为一级菜单"<br>"把 polo shirt 移到 women dress 下面" | 从原 parent.child 中移除，放入目标位置 |
| **改名** | "把 dress 改名为连衣裙" | 改 name 字段 |
| **增子项** | "在 clothes 下加一个子菜单 New" | 在对应 parent.child 中 push 新对象 |
| **删子项** | "删除 sand dress" | 从 parent.child 中移除该项 |

---

## Step 2：获取当前菜单

调用 [info](./info.md)：

```bash
node scripts/proxy/api-call.js GET "/api/skill/menu/info?menu_id=<menu_id>"
```

得到 `data.menu_tree_items`。

---

## Step 3：执行修改

### 3.1 改 URL 挂载

需要查目标实体的 id/handle/title。**核心流程**：查实体 info → 拿 id/handle/title → 更新菜单子项的 4 个字段。

| 链接目标 | url_type | url_value 模板 | 查询 API |
|----------|:---:|------|------|
| 商品 | 3 | `/products/{handle}` | product-info?id= |
| 商品专辑 | 2 | `/collections/{handle}` | product-collection/info?id= |
| 自定义页面 | 6 | `/pages/{handle}` | page/info?id= |
| 博客专辑 | 4 | `/blogs/{handle}` | blog-collection/info?id= |
| 博客文章 | 5 | `/blog/{handle}` | blog-article/info?id= |
| 固定链接 | 1/7/8/9/10/11/12 | 见下方固定链接表 | 无需查实体 |
| 自定义 URL | 8 | `<任意URL>` | 无需查实体 |

**改商品链接示例**：

```bash
# 1. 查商品
node scripts/proxy/api-call.js GET "/api/skill/product/info?id=7050"
# 拿到 {id: 7050, handle: "summer-dress", title: "Summer Dress"}

# 2. 修改目标子项的 4 个字段:
url_type:     3
url_value:    "/products/summer-dress"
object_id:    7050
object_title: "Summer Dress"
```

**改专辑链接示例**：

```bash
node scripts/proxy/api-call.js GET "/api/skill/product-collection/info?id=374"
# → url_type=2, url_value="/collections/clothes", object_id=374, object_title="clothes"
```

**改自定义页面链接示例**：

```bash
node scripts/proxy/api-call.js GET "/api/skill/page/info?id=390"
# → url_type=6, url_value="/pages/jeans-zone", object_id=390, object_title="牛仔裤专区"
```

**改固定链接**（首页 / Contacts / 查询订单 等——无需实体，直接设 4 个字段）：

| 目标 | url_type | url_value | object_id | object_title |
|------|:---:|------|:---:|------|
| 首页 | 1 | `/` | `""` | `""` |
| Contacts | 9 | `/contacts` | `""` | `""` |
| 查询订单 | 7 | `/account/order-query` | `""` | `""` |
| 所有商品 | 10 | `/collections/all` | `""` | `""` |
| 评论页 | 11 | `/review/all` | `""` | `""` |
| 专辑列表 | 12 | `/collections` | `""` | `""` |
| 自定义 URL | 8 | `<任意URL>` | `""` | `""` |

> 完整枚举见 [workflow-build.md 5.0 节](./workflow-build.md#50-url_type-枚举)。

### 3.2 改层级

层级通过 `child` 嵌套控制，不设 `parent_id`。

**提升为一级**：从原 parent.child 中移除该项，push 到 items 顶层。

**移入其他父级**：从旧 parent.child 中移除，push 到新 parent.child 中。

**降为子级**：从 items 或 parent.child 中移除，push 到目标 parent.child 中。

### 3.3 增删

**新增子项**：在目标 parent.child 中 push 新对象，`id` 留空 `""`。

```json
{
  "id": "",
  "name": "新菜单名",
  "url_type": "",
  "url_value": "",
  "object_id": "",
  "object_title": "",
  "open_new": 2,
  "is_hidden": 2,
  "child": []
}
```

**删除子项**：从 parent.child 中移除该项。

---

## Step 4：清理 + 提交

### 4.1 清理后端字段

每个 item 去掉这些字段（后端自动处理）：

```
shop_id, menu_id, parent_id, level, position,
created_at, updated_at, remote_id
```

### 4.2 提交

调用 [update](./update.md)：

```bash
node scripts/proxy/api-call.js POST /api/skill/menu/update --data <body.json>
```

Body：

```json
{
  "menu_id": <菜单树ID>,
  "menu_name": "<菜单树名称>",
  "menu_items": [<清理后的完整子项数组>]
}
```

---

## Step 5：验证

提交成功后再次 info 确认结果。

```bash
node scripts/proxy/api-call.js GET "/api/skill/menu/info?menu_id=<menu_id>"
```

输出最终菜单结构给用户确认。

---

## 完整示例

### 示例一：改链接 + 改层级

```
用户: 菜单ID 748:
1. my test dress 改为一级菜单，放最后，加入 Contacts 链接
2. polo shirt 链接改为商品ID 7039
```

执行：

```
info(748) → menu_tree_items
  ├── dress → ...
  │   ├── women dress → ...
  │   │   ├── child dress
  │   │   └── sand dress
  │   └── men dress
  │       └── polo shirt   ← 目标：改链接
  └── clothes
      ├── ...
      └── my test dress    ← 目标：升一级 + 加链接

查 product-info(id=7039) → Debossed Leather Tote, handle=debossed-leather-tote-dcdnxxg7

执行修改：
1. 从 clothes.child 中移除 my test dress
   → push 到 items 最后
   → 设 url_type=9, url_value="/contacts"
2. 更新 polo shirt：url_type=3, url_value="/products/debossed-leather-tote-dcdnxxg7",
   object_id=7039, object_title="Debossed Leather Tote"

clean → update → info 验证
```

### 示例二：改名

```
用户: 菜单ID 748，把 dress 改名为 连衣裙
```

```
info(748) → 找到 name="dress" → name="连衣裙"
clean → update → 验证
```

### 示例三：复合修改（多项修改一次完成）

```
用户: 菜单ID 748:
1. 把 dress 改名为 连衣裙
2. 把 clothes 下新增子菜单 "新品上市" 并挂 Contacts 链接
3. 删除 sand dress
```

```
info(748) → 获取完整的 menu_tree_items

1. 找到 name="dress" → name="连衣裙"
2. 找到 name="clothes" → child.push({
     id:"", name:"新品上市", url_type:9, url_value:"/contacts",
     object_id:"", object_title:"", open_new:2, is_hidden:2, child:[]
   })
3. 从 women dress.child 中找到并移除 name="sand dress"

clean → update → info 验证
```

> ⚠️ 多个修改必须在**同一次 info → 修改 → update** 周期内完成，避免信息不一致。

---

## 相关文档

- [菜单概况](../menu.md)
- [build 工作流](./workflow-build.md)
- [info API](./info.md)
- [update API](./update.md)
- [URL 选择器](./url-select.md)

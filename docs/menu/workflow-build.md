# 构建菜单工作流 (build)

> 从**缩进文本**构建完整菜单树：新建/重建/追加。
>
> 创建完成后需要修改 → 转到 **[workflow-patch.md](./workflow-patch.md)**

> **⚡ 铁律零**：**严格按用户提交的内容创建菜单，不自行增删任何菜单项。** 用户没写的菜单项（包括 Home），一律不添加。用户提交了什么就创建什么，原样转换。
> **⚡ 铁律一**：菜单挂载 URL 通过用户提供的信息去查找，**找不到则挂载链接留空**。不凭空构造，不强挂。
> **⚡ 铁律二**：调用每个 API 前，**必须先读对应文档确认参数名**。禁止凭记忆或猜测参数名（如 `product_id` vs `id`、`collection_id` vs `id`）。文档写什么就用什么。
> **⚡ 铁律三**：`新建` 前缀的实体（商品/专辑/页面/博客）**必须在 Step 4 阶段全部创建完成**，拿到 id/handle/title 后**才能进 Step 5 组装 menu_items**。不得将创建推迟到后续阶段，不得跳过。
> **⚡ 铁律四**：商品/专辑创建如果需要图片，必须生图。AI 生图耗时较长，**分批并发**：每批最多 5 张图同时生成（5 个并行 exec），等该批全部完成后再进行下一批。禁止逐张串行等待。商品创建只需主图一张。
> **⚡ 铁律五**：生图失败需重试；如果 AI 生图不可用，使用 `canvas` 或本地绘图工具生成一张简易占位图（对应尺寸的纯色 + 文字），保证图片存在。

## 概述

批量添加/编辑菜单项，支持二段式确认 + 自动解析菜单层级 + URL 挂载。

## 一、二段式提交流程

**整个操作**遵循二段式：

1. 用户提交菜单文本 + 菜单树信息 → **先列出可用的 URL 类型**让用户对照 → 核对检查 → 展示给用户确认
2. 用户发送"确认"/"执行" → 开始执行。用户补全 → 重新整理展示。用户强制执行（不补全）→ 缺失项按默认值
3. 缺失项默认值：未指定菜单树 → 新建；未指定菜单树名称 → AI 根据内容生成；未指定编辑方式 → 追加

### 1.1 可用 URL 类型速查

收到用户提交后，先展示此表，方便用户确认 `[]` 中的叫法是否正确：

| 用户写法 `[]` 内 | 对应 url_type |
|------------------|:---:|
| `商品专辑ID：<id>` | 2 |
| `商品ID: <id>` | 3 |
| `商品标题: <标题>` | 3 |
| `新建商品: <标题>` | 3 |
| `新建商品专辑: <标题>` | 2 |
| `自定义页面ID: <id>` | 6 |
| `新建自定义页面: <标题>` | 6 |
| `博客专辑ID: <id>` | 4 |
| `新建博客专辑: <标题>` | 4 |
| `博客文章ID: <id>` | 5 |
| `新建博客文章: <标题>` | 5 |
| `首页` | 1 |
| `Contacts` | 9 |
| `查询订单` | 7 |
| `所有商品` | 10 |
| `评论页` | 11 |
| `专辑列表` | 12 |
| `自定义URL: <url>` | 8 |

### 1.2 二段式核对检查

浏览用户提交的每个菜单项，逐项核对 `[]` 内容，向用户展示并提示：

**a. 菜单树信息**
- 未指定菜单树 ID → 默认**新建菜单树**
- 未指定菜单树名称 → 提示用户填写；用户不填写则 AI 根据菜单内容自动生成一个名称

**b. 菜单项 URL 挂载完整性**
- `[]` 内说明是否匹配速查表中的某种写法
- 说明是否足以找到实体（ID 是数字、标题是字符串）
- 信息不完整的 → 提示用户修正；用户不修正 → 该项链接留空

**c. `类型: 参数` 参数为字符串的智能推断**
- 参数为纯数字 → 按 ID 查询
- 参数为字符串（非纯数字）→ **一律按标题/名称搜索**
- 只有明确写了 `新建` 前缀的才触发创建，不可自行为用户创建

**d. 搜索不到的处理**
- 搜索不到结果 → 该项链接留空（遵循铁律）

---

## 二、Step 1：确定菜单树

| 用户提供 | 处理方式 |
|----------|----------|
| 菜单树 ID + 编辑方式 | 直接使用。编辑方式：`覆盖` 或 `追加`（默认） |
| 菜单树 ID，未指定编辑方式 | 默认 `追加` |
| 未提供菜单树 | **默认新建**。调用 [create](./create.md) |
| 菜单树名称 | 用户提供则使用；未提供则 AI 根据菜单内容自动生成（如取一级菜单名拼接） |

> 新建菜单树 → 调用 [create](./create.md)，得到 `menuId`。

---

## 三、Step 2：获取菜单树当前信息

调用 [info](./info.md) 获取当前完整 `menu_tree_items`。

- **覆盖模式**：后续丢弃旧 `menu_tree_items`
- **追加模式**：后续在旧 `menu_tree_items` 基础上追加新项

---

## 四、Step 3：解析用户提交的菜单层级

用户提交格式示例：

```
- dress [商品专辑ID：372]
 - women dress [商品ID: 7041]
  - child dress [新建商品: child dress in summer]
  - sand dress [商品标题: sand dress]
 - men dress
  - polo shirt [新建商品: 男士Polo衫]
- clothes [新建商品专辑: clothes]
 - winter coat [自定义页面: winter-guide]
 - jeans [新建自定义页面: 牛仔裤专区]
 - Contacts [Contacts]
 - my test dress
```

### 4.1 缩进 → 层级关系

> **⚡ 层级铁律**：**只看空格缩进数量**。`-` 前面的空格数决定层级，父级 = 上方最近且缩进少一级的项。
>
> **强制步骤（不可跳过）：**
> 1. 收到用户输入后，**逐行数空格数**，输出一张空格数标注表，例如：
>    ```
>    - dress              ← 0空格 → 一级
>     - women dress       ← 1空格 → 二级，父=dress
>      - child dress      ← 2空格 → 三级，父=women dress
>    ```
> 2. 根据标注表**画出层级树**（用 `├──` `└──` 缩进表示）
> 3. **先让用户确认层级树**，确认无误后才能进入 Step 4
>
> 最后一行也是 1 空格，属于它上方最近的一级项——**没有"最后一行自动升级"这种规则**。

**规则：**
- 每行以 `-` 开头。`-` 前面的**空格数**决定层级：
  - 行首无空格（即 `- ` 顶格）= 一级菜单
  - 1 个空格 + `-` = 二级（父级：上方最近一级）
  - 2 个空格 + `-` = 三级（父级：上方最近二级）
  - 以此类推……
- 同级按出现顺序排列（`position`）。
- **不再手动设 `parent_id`**，后端按 `child` 嵌套层级自动推断。

**完整解析示例（含常见误判对照）：**

```
用户输入（每行前有空格和 -）：
- dress [商品专辑ID：372]           ← 0空格 = 一级
 - women dress [商品ID: 7041]       ← 1空格 = 二级，父=dress
  - child dress [新建商品: ...]     ← 2空格 = 三级，父=women dress
  - sand dress [商品标题: ...]      ← 2空格 = 三级，父=women dress
 - men dress [商品]                 ← 1空格 = 二级，父=dress
  - polo shirt [新建商品: ...]      ← 2空格 = 三级，父=men dress
- clothes [新建商品专辑: ...]       ← 0空格 = 一级
 - winter coat [自定义页面: ...]    ← 1空格 = 二级，父=clothes
 - jeans [新建自定义页面: ...]      ← 1空格 = 二级，父=clothes
 - Contacts [Contacts]              ← 1空格 = 二级，父=clothes
 - my test dress                    ← 1空格 = 二级，父=clothes

⚠️ 注意：my test dress 在 this input 中是 1 空格，属于 clothes 的子项。
如果它没有缩进（0空格），就是独立一级。

正确解析树：
dress (一级)
├── women dress (二级)
│   ├── child dress (三级)
│   └── sand dress (三级)
├── men dress (二级)
│   └── polo shirt (三级)
clothes (一级)
├── winter coat (二级)
├── jeans (二级)
├── Contacts (二级)
└── my test dress (二级)

转换后的 JSON：
[
  { "name": "dress", "child": [
      { "name": "women dress", "child": [
          { "name": "child dress" },
          { "name": "sand dress" }
      ]},
      { "name": "men dress", "child": [
          { "name": "polo shirt" }
      ]}
  ]},
  { "name": "clothes", "child": [
      { "name": "winter coat" },
      { "name": "jeans" },
      { "name": "Contacts" },
      { "name": "my test dress" }
  ]}
]
```

**⚠️ 常见误判陷阱：**

| 陷阱 | 说明 | 正确做法 |
|------|------|----------|
| 把同级多个二级当父子 | ` - a` ` - b` 都是二级，同空格数 = 同级，b 不是 a 的子项 | 数空格，同空格数 = 同级 |
| 不看空格只看 `-` 位置 | `-` 对齐不代表同级，空格数才决定层级 | 数 `-` 前面的空格字符数 |
| 跳过中间层级 | 不能从一级直接跳到三级 | 没有二级父级时视为异常，需确认 |
| 把最后一项自动归到上级 | ` - my test dress` 缩进 1 空格，属于它上面最近的一级项 | 严格按空格数判定，不靠"感觉" |

### 4.2 中括号 `[]` 解析

`[]` 格式：`类型: 参数`（冒号可为中文 `：` 或英文 `:`）。

**参数类型智能推断规则**：
- 参数为**纯数字** → 按 ID 查询
- 参数为**字符串**（非纯数字）→ 一律按标题/名称搜索
- 只有前缀含 `新建` 才触发创建，不可自行创建

| 中括号内容 | 含义 | 处理 |
|------------|------|------|
| `商品专辑ID：372` | 挂载到指定专辑 | `url_type=2`，查 [collection-info](../collections/info.md) → id/handle/title |
| `商品ID: 7041` | 挂载到指定商品 | `url_type=3`，查 [product-info](../products/api/product-info.md) → id/handle/title |
| `商品标题: <标题>` | 按标题搜商品 | 列表 API 搜索 → 先精确匹配 title，无则最接近，空则忽略 |
| `新建商品: <标题>` | 先创建商品 | 创建 → [product-info](../products/api/product-info.md) 得 id/handle/title → `url_type=3` |
| `新建商品专辑: <标题>` | 先创建专辑 | 创建 → [collection-info](../collections/info.md) 得 id/handle/title → `url_type=2` |
| `自定义页面ID: <id>` | 挂载到指定页面 | `url_type=6`，查 [page-info](../page/api/page-info.md) |
| `新建自定义页面: <标题>` | 先建页面 | 创建 → [page-info](../page/api/page-info.md) → `url_type=6` |
| `自定义页面: <字符串>` | 按标题搜页面 | 非纯数字 → 按标题搜索；ID 必为数字，字符串不可能是 ID |
| `博客专辑ID: <id>` | 挂载到博客专辑 | `url_type=4`，查 [blog-collection-info](../blog-collection/info.md) |
| `新建博客专辑: <标题>` | 先建博客专辑 | 创建 → `url_type=4` |
| `博客文章ID: <id>` | 挂载到文章 | `url_type=5`，查 [blog-article-info](../blog-article/info.md) |
| `新建博客文章: <标题>` | 先建文章 | 创建 → `url_type=5` |
| `首页` | 网站首页 | `url_type=1`，固定链接 |
| `Contacts` | 联系我们 | `url_type=9`，固定链接 |
| `查询订单` | 订单查询 | `url_type=7`，固定链接 |
| `所有商品` | 全部商品 | `url_type=10`，固定链接 |
| `评论页` | 商品评论 | `url_type=11`，固定链接 |
| `专辑列表` | 专辑列表 | `url_type=12`，固定链接 |
| `自定义URL: <url>` | 任意 URL | `url_type=8` |
| `<只有类型无参数>` 如 `商品` | 说明不完整 | ⚠️ 提示用户补全；不补全 → 链接留空 |

**无 `[]` 的菜单项**：不挂载链接，`url_type`/`url_value`/`object_id`/`object_title` 均留空 `""`。

---

### 4.3 Step 4 执行铁律

> ⚠️ Step 4 是整个工作流最关键的阶段。**所有 `新建` 实体必须在本阶段全部创建完成**，包括生图、上传、调用创建 API，拿到 id/handle/title 后**才能进入 Step 5**。

**执行顺序**：
1. 先处理**已有实体查询**（搜 ID/标题）——这些秒级完成
2. 再批量处理**新建实体创建**（需生图）——按类型分批并发
   - **页面**：不需要图片，直接创建
   - **商品**：先生图 → 上传 → 创建（必填主图）
   - **专辑**：先生图 → 上传 → 创建
   - **博客专辑/文章**：一般不需要图片，直接创建

**分批生图策略**：
```
总共有 N 张图要生成 → 分成 ceil(N/5) 批，每批 ≤5 张
批次1：同时启动 5 个 image-gen generate 进程（exec + background）
       → 等全部完成（process poll）
批次2：继续下一批 5 个
...
所有图生成完毕 → 统一上传 → 调用创建 API
```

**创建后校验**：每个新建实体创建后，立即调 info 确认拿到 id/handle/title，记录在案。

---

## 五、Step 4（续）：URL 映射与实体 API

> 接上节，将查到的实体映射为 `url_type` / `url_value` / `object_id` / `object_title`。

### 5.0 url_type 枚举

> 以下为完整枚举。Step 4 中所有 URL 映射都基于此表。

| code | text | url 模板 | 需要实体 | `[]`写法 |
|:----:|------|----------|----------|
| `1` | 首页 | `/` | ❌ | `首页` |
| `2` | 商品专辑页 | `/collections/{handle}` | ✅ 专辑 | `商品专辑ID`, `新建商品专辑` |
| `3` | 商品详情页 | `/products/{handle}` | ✅ 商品 | `商品ID`, `商品标题`, `新建商品` |
| `4` | 博客专辑页 | `/blogs/{handle}` | ✅ 博客专辑 | `博客专辑ID`, `新建博客专辑` |
| `5` | 博客文章页 | `/blog/{handle}` | ✅ 文章 | `博客文章ID`, `新建博客文章` |
| `6` | 自定义页面 | `/pages/{handle}` | ✅ 页面 | `自定义页面ID`, `自定义页面`, `新建自定义页面` |
| `7` | 查询订单 | `/account/order-query` | ❌ | `查询订单` |
| `8` | 自定义 URL | 任意 URL | ❌ | `自定义URL: <url>` |
| `9` | Contacts | `/contacts` | ❌ | `Contacts` |
| `10` | 商品专辑页(所有商品) | `/collections/all` | ❌ | `所有商品` |
| `11` | 商品评论页 | `/review/all` | ❌ | `评论页` |
| `12` | 专辑列表页 | `/collections` | ❌ | `专辑列表` |

### 5.1 url_type → menu_item 字段赋值

> 每个 menu_item 有 4 个字段由 url_type 决定：`url_type` / `url_value` / `object_id` / `object_title`。

**以商品为例** `{id: 5571, handle: "summer-sand-dress", title: "summer sand dress"}`：

```
url_type:    3
url_value:   "/products/summer-sand-dress"
object_id:   5571
object_title: "summer sand dress"
```

以 Contacts 为例：

```
url_type:    9
url_value:   "/contacts"
object_id:   ""
object_title: ""
```

以自定义 URL `https://www.baidu.com` 为例：

```
url_type:    8
url_value:   "https://www.baidu.com"
object_id:   ""
object_title: ""
```

---

### 5.2 实体查询与创建 API 速查

> 以下 API 均在 Step 4 中使用。

#### 商品

| 操作 | API | 说明 |
|------|-----|------|
| 搜索 | [product-list](../products/api/product-list.md) | 按标题搜索 |
| 详情 | [product-info](../products/api/product-info.md) | 通过 id 获取 id/handle/title |
| 创建 | [product-create](../products/api/product-create.md) | 缺失信息 AI 生成（含主图） |

#### 商品专辑

| 操作 | API | 说明 |
|------|-----|------|
| 搜索 | [collection-list](../collections/list.md) | 按标题搜索 |
| 详情 | [collection-info](../collections/info.md) | 通过 id 获取 id/handle/title |
| 创建 | [collection-create](../collections/create.md) | 创建后得 id/handle/title |

#### 自定义页面

| 操作 | API | 说明 |
|------|-----|------|
| 搜索 | [page-list](../page/api/page-list.md) | 按标题搜索 |
| 详情 | [page-info](../page/api/page-info.md) | 通过 id 获取 id/handle/title |
| 创建 | [page-create](../page/api/page-create.md) | 创建后得 id/handle/title |

#### 博客专辑

| 操作 | API | 说明 |
|------|-----|------|
| 搜索 | [blog-collection-list](../blog-collection/list.md) | 按标题搜索 |
| 详情 | [blog-collection-info](../blog-collection/info.md) | 通过 id 获取 id/handle/title |
| 创建 | [blog-collection-create](../blog-collection/create.md) | 创建后得 id/handle/title |

#### 博客文章

| 操作 | API | 说明 |
|------|-----|------|
| 搜索 | [blog-article-list](../blog-article/list.md) | 按标题搜索 |
| 详情 | [blog-article-info](../blog-article/info.md) | 通过 id 获取 id/handle/title |
| 创建 | [blog-article-create](../blog-article/create.md) | 创建后得 id/handle/title |

---

## 六、Step 5：转换为 menu_items 并更新

> 使用 Step 2 获取的 `menu_tree_items`（不重复调用 info）。

### 6.1 层级 → child 嵌套转换

用户的缩进层级必须转成 `child` 嵌套结构，**不能设 `parent_id`**（后端按嵌套层级自动推断）。

```
用户缩进：
- dress                     → menu_items[0] (一级)
 - women dress              → menu_items[0].child[0] (二级)
  - child dress             → menu_items[0].child[0].child[0] (三级)

转换后的 JSON 结构：
{
  "menu_items": [
    {
      "id": <已有或"">,
      "name": "dress",
      "url_type": 2,
      "url_value": "/collections/...",
      ...
      "child": [
        {
          "id": <已有或"">,
          "name": "women dress",
          "url_type": 3,
          ...
          "child": [
            {
              "id": "",
              "name": "child dress",
              ...
              "child": []
            }
          ]
        }
      ]
    }
  ]
}
```

### 6.2 组装逻辑

1. Step 2 得到 `menu_tree_items`（已有子项列表）
2. **追加模式**：`menu_tree_items` + 新解析的子项（去掉了 `parent_id`/`level`/`position` 等后端字段）
3. **覆盖模式**：仅新解析的子项
4. 已有子项保留原 `id`（int），新增子项 `id` 留空 `""`
5. 调用 [update](./update.md) 提交全量 `menu_items`

### 6.3 提交前检查

- ✅ 所有子项去掉 `parent_id`、`level`、`position`、`shop_id`、`menu_id`、`created_at`、`updated_at`、`remote_id`
- ✅ 新增子项 `id` `""`，已有子项 `id` 为 int
- ✅ `object_id` 无值时传 `""`，不是 `0`

---

## 七、Step 6：验证与修正

> 详细修正流程见独立工作流 → **[workflow-patch.md](./workflow-patch.md)**

### 7.1 适用场景

菜单更新完成后，如果用户反馈：
- 某个子项的 URL 挂载不正确
- 层级关系不对
- 需要修改某个子项的名称、链接类型
- 需要在已有菜单树中增删子项

**均可走此修正流程**，无需从头重建。

### 7.2 修正流程

1. **获取当前菜单完整数据** — 调用 [info](./info.md) 获取 `menu_tree_items`
2. **定位目标子项** — 根据用户指定的子项名称或 ID 找到对应节点
3. **执行修改** — 修改 `url_type` / `url_value` / `object_id` / `object_title` / `name`，或增删子项
4. **重新提交** — 调用 [update](./update.md) 提交修改后的完整 `menu_items`（全量替换）
5. **验证** — 提交成功后再次 [info](./info.md) 确认结果

### 7.3 示例

```
用户: 把 women dress 的链接改成商品ID 7050
→ info 获取 menu_tree_items
→ 找到 name=women dress 的节点
→ 查 product-info(id=7050) 获取 handle + title
→ 更新该节点的 url_type/url_value/object_id/object_title
→ update 提交
```

```
用户: 把 sand dress 挂载到商品专辑 372
→ info 获取 menu_tree_items
→ 找到 name=sand dress 的节点
→ 查 collection-info(id=372) 获取 handle + title
→ 更新 url_type=2, url_value=/collections/{handle}, object_id=372
→ update 提交
```

---

## 八、完整工作流总结

```
用户提交菜单文本 + 菜单树信息
    ↓
二段式：整理 + 展示 + 补全 → 用户确认
    ↓
Step 1: 确定 menu_id + 编辑方式（指定 / 新建，覆盖 / 追加）
    ↓
Step 2: info 获取 menu_tree_items（一次，后续共享）
    ↓
Step 3: 解析缩进 → 层级关系；解析 [] → URL 目标
    ↓
Step 4: 【全部执行完毕才能进 Step 5】
    ├── 已有实体查询（秒级，先做）
    ├── 新建实体（分批生图 → 上传 → 创建）
    │     ├── 生图：每批 ≤5 张并发
    │     ├── 上传
    │     └── 创建 + info 校验
    └── 全部 URL 就位确认
    ↓
Step 5: 缩进转换为 child 嵌套 + 全量组装 menu_items + update
    ↓
Step 6: 验证与修正（用户不满意 → info → 定位修改 → update）
    ↓
完成
```

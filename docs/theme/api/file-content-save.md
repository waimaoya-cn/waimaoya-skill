# 模版装修-模板文件内容-保存

> 路径：`POST /api/skill/theme-liquid/save-file-content`
> 🚨 本接口**既可以保存系统原有文件，也可以创建全新模版文件**（assets 可新建 `.js`/`.css`，layout/sections/snippets 均可新建，详见下文「创建新文件」章节）。⚠️ **`templates` 目录例外（v6.36）**：新增 template 页面文件（如 `collection.backpacks.json`）必须使用 [增加 template 页面文件](./add-template-file.md)；本接口仅用于保存/修改 templates 下**已存在**的文件。
> 保存成功后，该文件将被标记为二次开发文件，之后通过[模版装修-模板文件树](./file-tree.md) 可在 `develop_tree` 中看到该文件。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 店铺模板 ID。从 [店铺模版-列表](./shop-list.md)  获取 |
| `dir_name` | string | 是 | 文件夹名称。有效值：`assets`、`config`、`layout`、`locales`、`sections`、`snippets`、`templates`，不可为其他值 |
| `file_name` | string | 是 | 文件名称。需符合所在文件夹的文件后缀要求，见下方表格 |
| `file_content` | string | 是 | 修改后的文件内容 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "data": {
            "theme_id": "832",
            "dir_name": "layout",
            "file_name": "theme.liquid",
            "content": "修改后保存的文件内容"
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 保存结果 |
| `theme_id` | string | 店铺模板 ID |
| `dir_name` | string | 文件夹名称 |
| `file_name` | string | 保存的文件名 |
| `content` | string | 保存后的文件内容 |

## 附加表格（枚举/配置）

| 文件夹 | 允许的后缀 | 说明 |
|------|------|------|
| `assets` | `.js`、`.css` | 仅 JS 和 CSS 文件 |
| `config` | `.json` | 仅 JSON 配置文件 |
| `layout` | `.liquid` | 仅 Liquid 模板文件 |
| `locales` | `.json` | 仅 JSON 语言文件 |
| `sections` | `.liquid`、`.json` | Liquid 区块文件和 JSON 配置 |
| `snippets` | `.liquid` | 仅 Liquid 代码片段 |
| `templates` | `.json` | 仅 JSON 页面配置 |

## 创建新文件（不只是保存已有文件）——JS/CSS 注入的官方通道

> 🚨 本接口**既可以保存系统原有文件，也可以创建全新模版文件**。模版二次开发 / 复刻需要写 JS、CSS 时，一律通过本接口创建资源文件，然后在 section/layout 中引入——这是最可靠的注入方式（实测：snippet 预置 hook 不渲染、scripttag 插件不自动执行，均不可靠，见 lessons.md §6.9）。⚠️ **templates 目录除外**：新增页面布局文件（如 `collection.<key>.json`）必须用 [增加 template 页面文件](./add-template-file.md)。

### 可创建的文件类型（dir_name + 后缀）

| 文件夹 | 可创建 | 用途 |
|---|---|---|
| `assets` | `.js` / `.css` | **自定义 JS / CSS 资源**（如 `bluetti-custom.js`、`bluetti-custom.css`） |
| `layout` | `.liquid` | 新的页面入口文件（如 `page.custom.liquid`，配合 templates 使用） |
| `sections` | `.liquid` / `.json` | 新装修卡片 / 新 section 配置 |
| `snippets` | `.liquid` | 新代码片段（供 `{% render %}` 引入） |

### JS/CSS 创建 + 引入流程（推荐）

1. 创建资源文件：
   - `dir_name` = `assets`，`file_name` = `bluetti-custom.js`（或 `.css`），`file_content` = 完整代码
2. 在需要引入的 section（或 layout）文件里添加：
   - JS：`{{ "bluetti-custom.js" | asset_url | script_tag: defer: "defer" }}`
   - CSS：`{{ "bluetti-custom.css" | asset_url | stylesheet_tag }}`
   - （`asset_url` 用法见 `liquid/basics.md`）
3. 保存后回读验证文件内容，再生成新签名地址核对实际页面 active/key；不为装修预览自动刷新全店。CSS/JS 等静态资源单独核对版本，正式发布后按授权刷新缓存并检查公开地址。创建的新文件会出现在 `develop_tree`，且 `is_system=false`

## 注意
1. 保存前建议先通过 [模版装修-模板文件内容-获取](./file-content-get.md) 读取原始内容
2. 保存后该文件被标记为二次开发文件，会在 [模版装修-模板文件树](./file-tree.md) 的 `develop_tree` 中出现
3. 修改后的内容会覆盖该文件，请确认内容正确后再提交
4. **`templates` 目录新增页面文件必须使用 [增加 template 页面文件](./add-template-file.md)**（本接口仅保存/修改已存在文件；templates 下仅允许 `.json`）

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme-liquid/save-file-content' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":"832","dir_name":"layout","file_name":"theme.liquid","file_content":"修改后的文件内容"}'
```

## 补充说明（实测/建议）
1. 保存前建议先通过 [模版装修-模板文件内容-获取](./file-content-get.md) 读取原始内容
2. > ⚠️ 修改前建议先通过 [获取文件内容](./file-content-get.md) 读取原始内容，在其基础上修改。
3. ⚠️ 保存为**全量覆盖**该文件的内容。
4. 保存前建议先 [获取文件内容](./file-content-get.md) 得到原始内容再修改。
5. 内容较大时（Liquid 文件可能很长）建议用 `--data` 文件方式提交。

# 页面结构 — Header / Content / Footer

## 三层架构

```
layout/theme.liquid
  │
  ├── {% sections 'header-group' %}   → sections/header-group.json  （页面顶部）
  ├── {{ content_for_layout }}        → templates/{page}.json        （页面内容）
  └── {% sections 'footer-group' %}   → sections/footer-group.json  （页面底部）
```

| 位置 | 用户说法 | API `dir_name` | 文件 |
|------|----------|---------------|------|
| 页面顶部 | 顶部 / header / 公告栏 | `sections` | `header-group.json` |
| 页面内容 | 首页 / 装修卡片 / 不指定位置时默认 | `templates` | 页面→文件完整映射见 [templates.md](./templates.md) |
| 页面底部 | 底部 / footer / 页脚 | `sections` | `footer-group.json` |

> 📄 各页面固定 section 与可删性判断见 [`templates.md`](./templates.md)。

## 读写 API

读取和保存均通过 `get-file-content` / `save-file-content` API，区别仅在于 `dir_name` 和 `file_name`。

```bash
# 读取 header-group
'{"theme_id":898,"dir_name":"sections","file_name":"header-group.json"}' \
  | node scripts/proxy/api-call-stdin.js POST /api/skill/theme-liquid/get-file-content

# 保存 header-group（先取出 content 字段，修改 JSON，再回写）
'{"theme_id":898,"dir_name":"sections","file_name":"header-group.json","file_content":"..."}' \
  | node scripts/proxy/api-call-stdin.js POST /api/skill/theme-liquid/save-file-content
```

> ⚠️ `file_content` 必须是完整 JSON **字符串**，不是对象。

> 🚨🚨 **页头子卡片铁律（rules.md #69）**：页头卡片（type=header）的子卡片**只允许 `topbar`（顶部栏）**；禁止添加巨型菜单类子卡片（`banner`/`product-list`/`collection-list`/`bloglist`/`custom_html`），否则会出现"鼠标悬停菜单弹出大图"等异常（实测教训）。页头能力由 header section 顶层 settings 提供（logo/菜单/搜索/购物车等）。
## header-group.json 结构

```json
{
  "name": {"text": "页头", "lang_params": {}},
  "type": "header",
  "order": ["annoucement-xxx", "header-xxx"],
  "sections": {
    "annoucement-xxx": {
      "type": "annoucement",
      "blocks": { "announcement_1": { "type": "item", "settings": { "message": ... } } },
      "block_order": ["announcement_1", ...],
      "settings": {
        "visibility": true,
        "homepage_only": true,
        "color_scheme": "badge-hot",
        "show_close": true,
        "autorotate": true,
        "autorotate_speed": 3
      }
    },
    "header-xxx": {
      "type": "header",
      "blocks": {
        "topbar_xxx": {
          "type": "topbar",
          "settings": {
            "color_scheme": "dark",
            "show_language_switcher": true,
            "show_currency_switcher": true,
            ...
          }
        }
      },
      "settings": {
        "header_design": "logo-center-menu-left",
        "sticky_header": "on_scroll_up",
        ...
      }
    }
  }
}
```

### 页眉设计与菜单上限（v6.11 / rules #79）

- `header_design` 枚举：`logo-center-menu-left` / `both-center` / `logo-left-menu-center` / `logo-center__2l` / `logo-left__2l`
- 一级菜单上限：**logo-center 系 ≤5、logo-left 系 ≤6**
- 装修完成后检查顶部菜单错位/溢出/换行：错位 → `logo-left-menu-center`（LOGO居左）；仍过长 → `logo-center__2l`（LOGO居中两行）
- 检查：`node scripts/theme/check-header-menu.js <theme_id>`（`--fix` 自动改写并回读 header-group.json）

### Sticky Header（官方机制，2026-08 确认）

- **配置**：header section 的 `settings.sticky_header`（如 `"on_scroll_up"`）
- **实现**：`assets/header.js` 的 `handleSticky()` 动态计算滚动方向，给 header 标签加 `scroll-up` / `scroll-down` class（另有 `stuck`）
- **二次开发**：用官方 class 写收起/展开样式（如 `scroll-down` 时 `transform: translateY(-100%)`），**不要自己写滚动监听 JS**（官方已有）；收起行为属主题自带能力，复刻/装修时检查 sticky_header 配置即可

### 常见操作

| 操作 | 做法 |
|------|------|
| 删除公告栏 | 从 `order` 移除 `annoucement-xxx`，删 `sections` 中对应 key |
| 隐藏公告栏 | 设 `sections[xxx].settings.visibility = false` |
| 改顶部栏背景色 | 改 `topbar_xxx.settings.color_scheme` |
| 隐藏语言/货币切换 | 设 `show_language_switcher` / `show_currency_switcher` = false |

## footer-group.json 结构

```json
{
  "name": {"text": "页脚", "lang_params": {}},
  "type": "footer",
  "order": ["footer-xxx"],
  "sections": {
    "footer-xxx": {
      "type": "footer",
      "blocks": {
        "footer_1": {"type": "newsletter", ...},
        "footer_2": {"type": "spacing", ...},
        "link_list_xxx": {"type": "link_list", ...}
      },
      "settings": {
        "color_scheme": "footer",
        "show_social": true
      }
    }
  }
}
```

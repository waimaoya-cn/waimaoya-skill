# 商品属性色卡 (ColorCard)

> 子文档目录：`docs/colorcard/`。
> 插件：Addons Colorcard — 颜色规格多的商品用色卡图展示（如婚纱几十种颜色）。

## 概念

商品颜色规格属性多时，文字/规格图展示不直观，用色卡图展示。色卡通过 `attr_name` 匹配规格属性名、`items` 的 key 匹配规格属性值。

## 使用流程

```
配置：get（确认status=1）→ set（开关+尺寸）
色卡：create（attr_name + items）→ list / info → update（先info）→ delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-colorcard/get` | GET | [get](./colorcard/get.md) |
| 保存配置 | `/api/skill/addons-colorcard/set` | POST | [set](./colorcard/set.md) |
| 列表 | `/api/skill/addons-colorcard/list` | GET | [list](./colorcard/list.md) |
| 详情 | `/api/skill/addons-colorcard/info` | GET | [info](./colorcard/info.md) |
| 创建 | `/api/skill/addons-colorcard/create` | POST | [create](./colorcard/create.md) |
| 更新 | `/api/skill/addons-colorcard/update` | POST | [update](./colorcard/update.md) |
| 删除 | `/api/skill/addons-colorcard/delete` | POST | [delete](./colorcard/delete.md) |

## 注意事项

1. 使用前先 get 确认插件开启（status=1）。
2. ⚠️ `items` 结构复杂：key 匹配规格属性值，value 含 color/image/link_url/link_text/link_open_type（详见 [create](./colorcard/create.md)）。
3. 链接选择器 url_type 枚举以 info 返回为准。
4. 删除不可逆。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

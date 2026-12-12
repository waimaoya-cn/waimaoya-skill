# 商品列表描述 (ProdListAttr)

> 子文档目录：`docs/prodlistattr/`。
> 插件：Addons Prodlistattr — 商品详情页展示一列商品简要描述（一行一段，多行显示）。

## 概念

前台商品详情页展示一列商品属性文字（一行一段文字，多行显示）。内容在**商品编辑页**为具体商品添加；本插件 API 只控制开启状态与显示位置。

## 使用流程

```
get（当前配置）→ positions（位置可选值）→ set 保存
  → 商品编辑页添加列表属性内容 → 前台展示
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodlistattr/get` | GET | [get](./prodlistattr/get.md) |
| 保存配置 | `/api/skill/addons-prodlistattr/set` | POST | [set](./prodlistattr/set.md) |
| 位置列表 | `/api/skill/addons-prodlistattr/positions` | GET | [positions](./prodlistattr/positions.md) |

## 注意事项

1. ⚠️ `position` **仅 vue 模版有效**；新架构模版（mirox/birox）用子卡片配置，不使用。
2. 列表属性内容在商品编辑页添加（非本插件 API）。
3. set 按字段更新，未提交字段保持原值（实测确认，官方文档标"全量更新"但实测为按字段）；仍建议先 get 再改。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

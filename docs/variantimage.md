# 商品规格图片 (VariantImage)

> 子文档目录：`docs/variantimage/`。
> 插件：Addons Variantimage — 多规格商品以图片形式展示规格（如服装颜色）。

## 概念

适用于多规格商品：把规格属性（如颜色）以图片形式展示在前台。**前提**：插件已开启 + 商品为多规格 + 商品变体已勾选图片。

## 使用流程

```
get（当前配置）→ 修改 default_show/variant_names → set 保存（自动刷新商品缓存）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-variantimage/get` | GET | [get](./variantimage/get.md) |
| 保存配置 | `/api/skill/addons-variantimage/set` | POST | [set](./variantimage/set.md) |

## 注意事项

1. 🔴 **default_show 与 variant_names 配合规则**（见 [set](./variantimage/set.md) 真值表）：`2`+空=第一个规格图片；`2`+名单=名单内规格图片；`1`=全文字；`3`=沿用全局。
2. 生效前提：多规格商品 + 变体已勾选图片。
3. ⚠️ **set 缺省即重置**：status/default_show/variant_names 未提交字段会被重置（实测确认），必须完整提交。
4. 保存后系统**自动刷新所有商品缓存**，无需手动刷新。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 商品规格多图 (VariantMultiImage)

> 子文档目录：`docs/variantmutilimage/`。
> 插件：Addons Variantmutilimage — 多规格商品为每个规格单独设置一组图片。
> 🔴 **B2C 店铺专属插件**，B2B 店铺调用返回店铺类型不支持错误。

## 概念

开启后，多规格商品可为每个变体单独配置一组图片；前台点击规格时只显示该规格对应的图片细节图。

## 使用流程

```
get（当前开关）→ set 保存（status）
```

> 规格多图的具体图片设置在商品编辑页完成（非本插件 API）。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-variantmutilimage/get` | GET | [get](./variantmutilimage/get.md) |
| 保存配置 | `/api/skill/addons-variantmutilimage/set` | POST | [set](./variantmutilimage/set.md) |

## 注意事项

1. 仅一个字段 `status`：`1` 开启，`2` 关闭；先 get 再 set。
2. B2C 专属（B2B 返回店铺类型不支持）。
3. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

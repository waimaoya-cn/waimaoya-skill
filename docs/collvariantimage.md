# 专辑规格主图 (CollVariantImage)

> 子文档目录：`docs/collvariantimage/`。
> 插件：Addons Collvariantimage — 专辑商品列表显示规格细节图 + URL 参数统一商品主图颜色。

## 概念

两个功能：

1. **URL 参数指定规格图**：通过 URL 参数统一商品主图颜色（如婚纱/礼服广告营销，`?mycolor=black` 全部显示黑色）。
2. **商品规格图显示**：商品列表底部显示规格图/色卡块，点击切换主图；进详情页 URL 带 variant 自动选中。

## 使用流程

```
get（当前 3 开关）→ set 保存
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `GET /api/skill/addons-collvariantimage/get` | GET | [get](./collvariantimage/get.md) |
| 保存配置 | `POST /api/skill/addons-collvariantimage/set` | POST | [set](./collvariantimage/set.md) |

## 注意事项

1. 3 字段均必填（仅 1/2）：status 总开关 / url_image_status / variant_image_status。
2. URL 参数规则：规格名 `color` → `?mycolor=值`；带空格规格名 → 空格转下划线（`?mydress_color=值`）。
3. 从未保存过配置时 get 返回默认 `2`（关闭）。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

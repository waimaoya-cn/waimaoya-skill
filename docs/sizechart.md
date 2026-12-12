# 尺码表 (SizeChart)

> 子文档目录：`docs/sizechart/`。
> 插件：Addons Sizechart — 商品尺码表（含长度/重量/体积单位换算）。

## 概念

尺码表不仅含服装尺码长度，还支持重量、体积单位。前台商品详情页点击尺码表按钮弹出详情，可切换 CM/IN 等单位查看换算值。

## 使用流程

```
配置：get → set（开关/展示位置）
单位：unit-info（单位类型与列表）→ unit-ratio（转换比率）
尺码表：create（含size_info）→ list / info → update（先info）→ change-status / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-sizechart/get` | GET | [get](./sizechart/get.md) |
| 保存配置 | `/api/skill/addons-sizechart/set` | POST | [set](./sizechart/set.md) |
| 单位详细 | `/api/skill/addons-sizechart/get-sizechart` | GET | [unit-info](./sizechart/unit-info.md) |
| 单位转换比率 | `/api/skill/addons-sizechart/get-units` | GET | [unit-ratio](./sizechart/unit-ratio.md) |
| 列表 | `/api/skill/addons-sizechart/list` | GET | [list](./sizechart/list.md) |
| 详细 | `/api/skill/addons-sizechart/info` | GET | [info](./sizechart/info.md) |
| 创建 | `/api/skill/addons-sizechart/create` | POST | [create](./sizechart/create.md) |
| 更新 | `/api/skill/addons-sizechart/update` | POST | [update](./sizechart/update.md) |
| 更改状态 | `/api/skill/addons-sizechart/change-status` | POST | [change-status](./sizechart/change-status.md) |
| 删除 | `/api/skill/addons-sizechart/delete` | POST | [delete](./sizechart/delete.md) |

## 注意事项

1. ⚠️ **set 缺省即重置**：status/position 未提交字段会被重置（实测确认），必须完整提交。
2. ⚠️ **size_info 为复杂 JSON**：块类型 image/table/text + 单位字段（units_type/units_default/units_conversion），按 [create](./sizechart/create.md) 构造。
2. 单位选择先调 unit-info；`units_default` 与 `units_conversion` 不能相等。
3. 商品匹配：`priority` 权重越高越优先；`product_type` 1=全部/2=专辑/3=商品。
4. 删除不可逆。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

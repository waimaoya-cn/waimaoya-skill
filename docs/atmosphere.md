# 节日装扮 (Atmosphere)

> 子文档目录：`docs/atmosphere/`。
> 插件：Addons Atmosphere — 为网站配置节日头饰与飘落动画装扮，可创建多个方案、每个方案独立时间区间。

## 概念

创建多个节日装扮方案，每个方案使用不同时间区间（**同一时间段只能有一个方案，不可重叠**）。每个方案可配置：

1. 头饰图片（header/footer 左中右 6 个位置）+ 飘落动画图片（3 张）。
2. 活动时间区间（begin_at/end_at）。
3. 动画密度（1紧凑/2常规/3稀疏）、显示端口（PC/移动/平板可多选）。
4. 显示页面（全部/指定）、显示次数（每次/一次/一天一次）。
5. 隐藏条件（定时隐藏秒数 / 滚动百分比）。

## 关键字段

| 字段 | 说明 |
|------|------|
| `title` / `status` | 方案名称 / 1开启 2关闭 |
| `begin_at` / `end_at` | 活动时间区间（必填） |
| `image_fixed` | 头饰图片 `{header_left/middle/right, footer_left/middle/right}` |
| `image_falling` | 飘落动画 `{img1,img2,img3}`（选填） |
| `falling_density_type` | 1紧凑 2常规 3稀疏 |
| `device` | 显示端口数组（1PC 2移动 3平板） |
| `show_page_type` / `show_page_value` | 1全部 2指定页面（如 home） |
| `show_count_type` | 1每次加载 2只一次 3一天一次 |
| `hidden_type` / `hidden_value` | 1定时（秒 5/10/15/30/60/90/120）；2滚动（25/50/75%） |

## 使用流程

```
列表：list（分页/名称模糊/状态过滤）→ info（完整配置）
新增：save（不带id；建议 status=2 创建避免时间冲突校验）
更新：info → save（携带id，全量提交）
状态：change-status（批量开/关，开启会校验时段冲突）
删除：delete（批量，不可逆）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-atmosphere/list` | GET | [list](./atmosphere/list.md) |
| 详情 | `/api/skill/addons-atmosphere/info` | GET | [info](./atmosphere/info.md) |
| 保存 | `/api/skill/addons-atmosphere/save` | POST | [save](./atmosphere/save.md) |
| 删除 | `/api/skill/addons-atmosphere/delete` | POST | [delete](./atmosphere/delete.md) |
| 更改状态 | `/api/skill/addons-atmosphere/change-status` | POST | [change-status](./atmosphere/change-status.md) |

## 注意事项

1. **时间冲突错误码（实测修正，官方文档有误）**：save 冲突返回 `108701002`（message 含冲突方案名）；change-status 开启冲突返回 `108701005`。
2. change-status 的 ids 空/非法返回 `108701003`（实测，官方文档误写为 108701005）。
3. `begin_at` 晚于 `end_at` 仅在 status=1 时校验；status=2 也能保存（请自行保证时间先后）。
4. `hidden_value` 为字符串且必填（API 不校验取值，实测非法值可保存，请按文档范围填写）；`show_page_value` 页面类型见 page-types 接口。
5. **save 更新必须携带 status（实测）**：缺 status 报 108701002（status error）。
5. 图片路径非 http 开头需 api_base_url 拼接；图片上传走 base-images。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

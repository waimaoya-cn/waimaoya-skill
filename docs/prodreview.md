# 商品评论汇总 (ProdReview)

> 子文档目录：`docs/prodreview/`。
> 插件：Addons Prodreview — 将商品带图片评论汇总为独立瀑布流页面，点击图片可看详情、进商品页、分享。

## 概念

评论图片瀑布流汇总页，支持：

1. 配置页面标题（含颜色）、描述、封面图、SEO（Meta Title/Keywords/Description）。
2. 配置**评论菜单**：多个菜单项，每个关联一个或多个商品专辑，控制评论页展示范围。
3. 菜单是否显示开关（is_show_review_menu）。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭 |
| `is_show_review_menu` | 评论菜单 1显示 2隐藏 |
| `title` | 页标题 `{name, lang_params, color}` |
| `description` / `image` | 页描述 / 封面图 |
| `meta_title` / `meta_keywords` / `meta_description` | SEO 多语言字段 |
| `collection_ids` | 菜单关联专辑 id 数组 |

## 使用流程

```
配置：get → set（status/is_show_review_menu + title/description/image/meta_*，建议完整提交）
菜单：save（title + collection_ids + status，collection_ids 非空）→ list / info → save更新（带id）→ delete批量
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodreview/get` | GET | [get](./prodreview/get.md) |
| 保存配置 | `/api/skill/addons-prodreview/set` | POST | [set](./prodreview/set.md) |
| 评论菜单-列表 | `/api/skill/addons-prodreview/list` | GET | [list](./prodreview/list.md) |
| 评论菜单-详情 | `/api/skill/addons-prodreview/info` | GET | [info](./prodreview/info.md) |
| 评论菜单-保存 | `/api/skill/addons-prodreview/save` | POST | [save](./prodreview/save.md) |
| 评论菜单-删除 | `/api/skill/addons-prodreview/delete` | POST | [delete](./prodreview/delete.md) |

## 注意事项

1. **set 按字段更新（实测）**：status/is_show_review_menu 缺省时置默认 2；title/description/image/meta_* 缺省保留原值；建议完整提交。
2. **save 校验严格（实测）**：collection_ids 空数组 → `108002002`；status 缺省/非法（非1/2）→ `108002002`（status error），更新必须携带 status；title.name 非空。
3. `collection_ids` 专辑 id 来自商品专辑模块（product-collection）。
4. 错误码：108002002（save失败）/ 108002003（info id空）/ 108002005（delete ids非法）/ 108002006（delete失败）。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

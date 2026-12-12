# 自定义代码 (ScriptTag)

> 子文档目录：`docs/scripttag/`。
> 插件：Addons Scripttag — 向商城注入自定义 js/html 代码（接入第三方客服、统计工具、聊天插件等）。

## 概念

自定义一段 js（外层需 `<script>` 标签）或 html 代码注入商城，支持：

1. 设置触发页面（全部页面或指定页面类型）。
2. 设置代码位置（页面顶部或底部）。
3. 每个代码独立开启/关闭。

## 关键字段

| 字段 | 说明 |
|------|------|
| `title` | 代码名称 |
| `script` | js 代码，外层需 `<script>` 标签；html 可直接填 |
| `target_page_type` | 1全部页面，2指定页面 |
| `target_page_value` | 指定页面类型数组（type=2 时有效，见 page-types 接口） |
| `position` | 1顶部，2底部 |
| `status` | 1开启，2关闭 |

## 使用流程

```
新增：save（不带id：status+title+script+target_page_type+target_page_value+position）
查看：list（分页，不传参数返回全部）→ info（完整内容）
更新：info → save（携带id，全量字段）
删除：delete（ids批量，不可逆）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-scripttag/list` | GET | [list](./scripttag/list.md) |
| 详细 | `/api/skill/addons-scripttag/info` | GET | [info](./scripttag/info.md) |
| 保存 | `/api/skill/addons-scripttag/save` | POST | [save](./scripttag/save.md) |
| 删除 | `/api/skill/addons-scripttag/delete` | POST | [delete](./scripttag/delete.md) |

## 注意事项

1. **info 与 list 的 target_page_value 格式不同**：info 返回字符串（type=2 时是 JSON 串），list 返回数组。
2. **save 必须全量提交（实测）**：缺 title/script/target_page_value 等字段时服务端返回 500（IntegrityException），不会保存；status/position/target_page_type 传非法值会被纠正为默认 1（枚举纠正已实测确认）。
3. `target_page_value` 的页面类型值通过页面类型列表接口获取（home/collection/cart/blog_collection/list-collections 等）。
4. 错误码：102500001（id空）/ 102500002（保存失败）/ 102500003（ids非法）/ 102500004（删除失败）。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

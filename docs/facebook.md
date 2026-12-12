# facebook插件 (Facebook)

> 子文档目录：`docs/facebook/`。
> 插件：Addons Facebook — Facebook 像素（多 pixel + 转化 API）与 Facebook Catalog Feed。

## 概念

1. **facebook 像素**：支持多 pixel，不同页面可配置不同 pixel。JS 收集可能被 iOS14 屏蔽，可开启转化 API（`fca_status=1`）由服务端发送数据（更全面但增加服务器负载）。
2. **facebook feed（Catalog Feed）**：配置 feed 后需生成 xml 文件（用 feed 模块生成接口，task 方式；或 auto_update=1 每天自动更新）。

> 该插件仅支持 B2C 店铺。

## 使用流程

```
像素：get → set（⚠️ 整体覆盖，必须完整提交全部 configs）
Feed：feed-list / feed-info → feed-save（新增不带id；更新带id）→ 生成xml（feed模块 generate/自动更新）→ feed-delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-facebook/get` | GET | [get](./facebook/get.md) |
| 保存配置 | `/api/skill/addons-facebook/set` | POST | [set](./facebook/set.md) |
| feed-列表 | `/api/skill/addons-facebook/get-feed-list` | GET | [feed-list](./facebook/feed-list.md) |
| feed-详细 | `/api/skill/addons-facebook/get-feed-info` | GET | [feed-info](./facebook/feed-info.md) |
| feed-保存 | `/api/skill/addons-facebook/save-feed` | POST | [feed-save](./facebook/feed-save.md) |
| feed-删除 | `/api/skill/addons-facebook/delete-feed` | POST | [feed-delete](./facebook/feed-delete.md) |

## 注意事项

1. **set 整体覆盖（实测）**：提交的 `configs` 会替换全部像素配置，缺省 `configs` 会清空所有像素——必须先 get 再完整提交。
2. **feed 保存后需生成 xml**：用 feed 模块生成接口（task）或 auto_update=1。
3. feed 的 `feed_type=2`、`feed_url` 由系统生成，保存时无需提交。
4. `collection_ids`：save 传数组，list/info 返回 JSON 字符串（回环注意）。
5. 错误码：102201001（feed id空）/ 102201002（feed 保存失败，message 含具体原因，如缺 feed_title）/ 102201003（feed ids非法）/ 102201004（feed 删除失败，含不存在 id）。
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 专辑商品广告 (CollAdvertise)

> 子文档目录：`docs/colladvertise/`。
> 插件：Addons Colladvertise — 专辑商品列表中插入广告图/文字占位（站内引流）。
> 🔴 **B2C 店铺专属插件**，B2B 店铺调用返回店铺类型不支持错误。

## 概念

顾客访问商品专辑页时，商品列表中间嵌入设置的广告图片+文字，点击跳转到指定链接。

## 使用流程

```
create（指定专辑/页码/位置/图片/文字/链接）→ list / info → update / change-status / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 列表 | `/api/skill/addons-colladvertise/list` | GET | [list](./colladvertise/list.md) |
| 详情 | `/api/skill/addons-colladvertise/info` | GET | [info](./colladvertise/info.md) |
| 创建 | `/api/skill/addons-colladvertise/create` | POST | [create](./colladvertise/create.md) |
| 更新 | `/api/skill/addons-colladvertise/update` | POST | [update](./colladvertise/update.md) |
| 更改状态 | `/api/skill/addons-colladvertise/change-status` | POST | [change-status](./colladvertise/change-status.md) |
| 删除 | `/api/skill/addons-colladvertise/delete` | POST | [delete](./colladvertise/delete.md) |

## 注意事项

1. title ??? {name ??, lang_params ??}?url ???????url_type ??? info ??????
2. image ? http ??? api_base_url ???? [????](./base-images/upload.md)?
3. 专辑 ID 来自 [专辑列表](./collections/list.md)。
4. B2C 专属（B2B 返回店铺类型不支持）。
5. 删除不可逆。
6. code 10000014 = ????? ? **????**?????????

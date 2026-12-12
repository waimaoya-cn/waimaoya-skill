# 商品常见问答 (ProdFAQ)

> 子文档目录：`docs/prodfaq/`。
> 插件：Addons Prodfaq — 商品详情页常见问答（QA 组 + 商品匹配）。

## 概念

QA 是商品详情页描述/评论之外的补充模块。创建 QA 问答组并与商品匹配（一个商品可对应一个组，也可多商品对应一个组），前台商品详情页展示组内问答。

## 前台匹配规则

🔴 **一个商品只能显示一个 QA 组**：若一个商品匹配多个 QA 组，按权重（`position`）取最高者显示。

## 使用流程

```
配置：get → set（全局：开关/风格/FAQ样式/TAB标题）
QA组：create（名称+范围+问答内容）→ list / info → update → change-status / delete
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodfaq/get` | GET | [get](./prodfaq/get.md) |
| 保存配置 | `/api/skill/addons-prodfaq/set` | POST | [set](./prodfaq/set.md) |
| 列表 | `/api/skill/addons-prodfaq/list` | GET | [list](./prodfaq/list.md) |
| 详细 | `/api/skill/addons-prodfaq/info` | GET | [info](./prodfaq/info.md) |
| 创建 | `/api/skill/addons-prodfaq/create` | POST | [create](./prodfaq/create.md) |
| 更新 | `/api/skill/addons-prodfaq/update` | POST | [update](./prodfaq/update.md) |
| 删除 | `/api/skill/addons-prodfaq/delete` | POST | [delete](./prodfaq/delete.md) |
| 更改状态 | `/api/skill/addons-prodfaq/change-status` | POST | [change-status](./prodfaq/change-status.md) |

## 注意事项

1. ⚠️ **content 多语言结构为 `{msg, lang_params}`**，与 title 的 `{name, lang_params}` 不同，不要混用。
2. 商品范围：`product_type` 1=全部/2=专辑/3=商品，对应 `product_value` 分别为空数组/专辑 ID 数组/商品 ID 数组。
3. `position` 权重 0 起，越大越靠前；多组匹配时取最高。
4. 删除 QA 组不可逆。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

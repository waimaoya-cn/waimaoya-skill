# 商品浏览记录 (ProdViewed)

> 子文档目录：`docs/prodviewed/`。
> 插件：Addons Prodviewed — 记录顾客历史访问商品，前台侧栏展示浏览记录。

## 概念

顾客访问多个商品详情页时记录浏览历史，前台右侧/左侧图标可打开查看历史访问商品。

## 使用流程

```
get（拿完整配置底本）→ 修改字段 → set（整体提交）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodviewed/get` | GET | [get](./prodviewed/get.md) |
| 保存配置 | `/api/skill/addons-prodviewed/set` | POST | [set](./prodviewed/set.md) |

## 注意事项

1. ⚠️ **多语言结构为 `{name, language}`**（与其他模块的 `lang_params` 不同），用于 clear_all_text/clear_all_popup_text/diy_config.buttonName；`language` 无翻译时返回空数组 `[]`（实测确认）。
2. `show_pages` 仅 `show_type=2` 时生效，页面类型来自 [页面类型列表](./shop-info/page_types.md)。
3. `diy_config` 颜色字段（buttonBg/buttonColor/clearColor）仅 vue 模版生效，liquid 模版（mirox/birox）走全局配色。
4. 先 get 再 set（配置字段多，建议整体提交）。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

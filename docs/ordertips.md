# 订单小费 (OrderTips)

> 子文档目录：`docs/ordertips/`。
> 插件：Addons Ordertips — 结账页顾客可按订单商品金额比例给予小费，为商家创收。

## 概念

顾客在订单结账页选择小费比例（如 10%/20%/30%）或自定义输入，支持：

1. 多个小费比例选项 + 默认选中项（rates）。
2. 自定义小费输入 placeholder 文案。
3. 前台展示文案（标题/复选框/输入框/感谢文字）多语言（diy）。

## 关键字段

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭 |
| `rates` | `[{rate, is_default}]`，rate 为百分比 |
| `diy` | `{title, checkbox_name, placeholder_text, thank_text}`，均为 `{name, lang_params}` |

## 使用流程

```
get（查看当前配置）→ set（建议完整提交 status + rates + diy）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-ordertips/get` | GET | [get](./ordertips/get.md) |
| 保存配置 | `/api/skill/addons-ordertips/set` | POST | [set](./ordertips/set.md) |

## 注意事项

1. **set 按字段更新（实测）**：未提交字段保留原值；空请求体返回成功但**不修改任何配置**。
2. `rates` 建议仅一个 `is_default=true`。
3. **仅 B2C 店铺可用**。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

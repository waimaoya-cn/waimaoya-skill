# 订单结账备注 (OrderRemark)

> 子文档目录：`docs/orderremark/`。
> 插件：Addons Orderremark — 结账页添加备注输入项，顾客按方案填写信息（如婚庆日期、特殊要求），帮助收集订单信息。

## 概念

支持多个备注方案，每个方案可配置：类型（文本/固定日期范围/日期范围）、多语文案（标题/描述/Label）、必填、启用、国家范围、权重（position 控制显示顺序）。

## 备注类型

| type | 说明 |
|------|------|
| 1 | 文本输入框 |
| 2 | 固定日期范围（config 用 start_time/end_time 毫秒时间戳） |
| 3 | 日期范围（config 用 type_3_start_time/type_3_end_time 相对天数） |

## 使用流程

```
插件开关：get → set（status；空/缺失提交不保存）
方案：save（name+is_required+status+type+title+input_label+is_all_country，不带id新增）→ list / info → save（带id更新）→ delete（批量）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-orderremark/get` | GET | [get](./orderremark/get.md) |
| 保存配置 | `/api/skill/addons-orderremark/set` | POST | [set](./orderremark/set.md) |
| 列表 | `/api/skill/addons-orderremark/list` | GET | [list](./orderremark/list.md) |
| 详情 | `/api/skill/addons-orderremark/info` | GET | [info](./orderremark/info.md) |
| 保存 | `/api/skill/addons-orderremark/save` | POST | [save](./orderremark/save.md) |
| 删除 | `/api/skill/addons-orderremark/delete` | POST | [delete](./orderremark/delete.md) |

## 注意事项

1. **set 空/缺失 status 不保存（实测）**：返回 200 但配置保持原值。
2. **save 的 type 仅校验非空（实测）**：传 9 也能保存成功但前台不渲染，只应传 1/2/3。
3. 更新建议先 info 全量提交；`config` 未传时保存返回空串、详情返回 `[]`。
4. 错误码：105111003（ids非法）/ 105111004（删除不存在）。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

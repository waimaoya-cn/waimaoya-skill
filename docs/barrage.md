# 商品购买弹幕 (Barrage)

> 子文档目录：`docs/barrage/`。
> 插件：Addons Barrage — 前台商品详情页滚动显示"XX 购买了此商品"弹幕，营造热销氛围。

## 概念

顾客访问商品详情页时滚动显示购买弹幕，支持真实顾客 + 虚拟顾客组合，虚拟顾客由商家自定义。

## 关键配置

| 字段 | 说明 |
|------|------|
| `status` | 1开启 2关闭 |
| `duration` | 弹幕持续时间（秒） |
| `interval_time` | 弹幕切换间隔（秒） |
| `background_transparency` | 背景透明百分比 |
| `customer_type` | 1真实顾客 2真实+虚拟 3虚拟 |
| `customers` | 虚拟顾客列表 `[{name, country_code}]`，可为空数组 |
| `purchase_copywriting` | 购买文案 `{name, language}`，支持 `{{name}}` 占位符（顾客姓名） |
| `color_type` | 1默认 2自定义 |
| `background_color` / `text_color` | 背景色 / 文字颜色 |

## 使用流程

1. [get](./barrage/get.md) 获取当前完整配置。
2. 在返回数据基础上修改需要调整的字段。
3. [set](./barrage/set.md) 保存。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-barrage/get` | GET | [get](./barrage/get.md) |
| 保存配置 | `/api/skill/addons-barrage/set` | POST | [set](./barrage/set.md) |

## 注意事项

1. **set 推荐完整提交**：官方标注全部参数必填，schema 校验器强制全字段；API 底层按字段更新（实测），部分提交不推荐。
2. 购买文案 `{{name}}` 占位符展示时替换为顾客姓名。
3. `customer_type=1`（真实顾客）时 customers 可为空数组；2/3 时可配置虚拟顾客。
4. 多语言 key 见店铺支持的多语言列表接口。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

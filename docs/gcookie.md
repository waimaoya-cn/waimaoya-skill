# Cookie 意见征求 (GCookie)

> 子文档目录：`docs/gcookie/`。
> 插件：Addons Gcookie — Cookie 弹窗配置，含开关、国家范围、拒绝逻辑、多语言文本、颜色定制。

## 背景

欧盟（EEA）法规要求：广告商使用 Cookie 收集用户数据前须获得同意。开启本弹窗后，前台访客底部出现 Accept/Refuse 弹窗；未开启时，欧洲市场的客户数据无法用于再营销、无法回传到 Google 后台（其他国家不受影响）。对应 Google 意见征求模式（Consent Mode）。

## 概念

控制网站底部 Cookie 意见征求弹窗的完整配置，包括显示开关、生效国家、拒绝按钮行为、弹窗文本内容、配色方案等。

## 使用流程

```
获取当前配置 (get)  ← 拿完整 14 字段底本
  → 按用户要求修改对应字段值
  → 保存 (set，按字段更新)
```

**指定生效国家（`country_type = 2`）时：**
```
get 当前配置
  → 从 [国家列表](./shop-info/country_list.md)（GET /api/skill/base/get-country-list）取目标国家的 `code`（ISO alpha-2，如 CN/US/GB）
  → 把 `country_type` 改为 2、`country_codes` 设为选中国家简码数组
  → 连同其余 12 个字段一起 set
```

> ⚠️ set 按字段更新，未提交字段保持原值（实测确认不会清空）；仍建议先 get 拿到完整数据作为底本，修改后再整体 set。
> `country_codes` 的国家简码只能取自 [国家列表](./shop-info/country_list.md) 的 `code` 字段，不要自行猜测/编造。

## API 一览

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取配置 | `/api/skill/addons-gcookie/get` | GET | 查看/修改前获取当前完整配置 | [get](./gcookie/get.md) |
| 保存配置 | `/api/skill/addons-gcookie/set` | POST | 修改后保存（按字段更新） | [set](./gcookie/set.md) |

## 注意事项

1. **先 get 再 set（按字段更新）**：set 未提交字段保持原值（实测确认不会清空）；仍建议把 get 返回的全部 14 个字段一起提交
2. `country_type = 2`（勾选国家）时 `country_codes` 必填，简码取自 [国家列表](./shop-info/country_list.md) 的 `code`（ISO alpha-2）；即使 `country_type = 1`，get 也可能返回一个预置国家列表（如 EU 46 国）——**请原样保留，不要丢弃**
3. `is_show_refuse = 2` 时拒绝相关字段不生效但建议保持原值
4. `text_template` 中的 `{{anchor_text}}` 会被 `text_anchor` 对应语言版本替换；text_template/text_anchor 均为 `{ name, lang_params }`（name=基础语言，lang_params=各语言）
5. 颜色值使用十六进制如 `#524141`（`color_diy` 共 7 个颜色字段）
6. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件
7. `text_page_handle` 为锚文本链接指向的自定义页面 handle，取自 [自定义页面](./page.md) 模块（如 `returns-refunds`）

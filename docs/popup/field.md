# [弹窗公告-字段说明](../popup/field.md)

## 说明

弹窗公告插件有三个字段比较复杂，分别为：`diy_style`（弹窗样式）、`trigger_condition`（触发条件）、`target_customer`（目标用户），因此本文档对这三个字段进行**单独着重说明**，并给出 10 种弹窗类型各自的完整 JSON 示意，方便 API 调用时参考。

**创建/更新弹窗公告时**，无论哪种类型，都可以参考本文档快速构造 POST 请求数据：先看"一、顶级参数"确认根节点字段，再看"二、三、四"确认三个复杂字段的结构，最后对照"五、完整请求示例"选择对应类型直接修改。

### 三个复杂字段的关系（重要）

| 字段 | 10 种类型是否通用 | 说明 |
|------|------|------|
| `diy_style` | ❌ **不通用** | 不同的弹窗公告类型，`diy_style` 的 JSON 结构存在差异（如订阅弹窗有输入框、限时促销有倒计时、满减活动有渐变背景等），必须按对应类型的示意构造 |
| `trigger_condition` | ✅ **通用** | 10 种类型的 `trigger_condition` JSON 结构完全一样，可以直接复用本文档第三章的通用示例 |
| `target_customer` | ✅ **通用** | 10 种类型的 `target_customer` JSON 结构完全一样，可以直接复用本文档第四章的通用示例 |

> **构造 POST 数据口诀**：`trigger_condition`、`target_customer` 两个字段**任何类型都一样，直接复制通用示例**；只有 `diy_style` 需要根据弹窗类型，从"五、完整请求示例"中**选择对应类型**的 `diy_style` 来构造。

## 一、顶级参数（请求体根节点）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | int | 否 | 弹窗活动 ID。**编辑时必传**，创建时无需传递 |
| `type` | string | 是 | 弹窗类型标识（见下方枚举值） |
| `status` | int | 是 | 弹窗状态，固定传 `1` 表示启用 |
| `diy_style` | object | 是 | 弹窗样式与内容配置（详见第二章） |
| `trigger_condition` | object | 是 | 触发条件与展示逻辑配置（详见第三章） |
| `target_customer` | array | 是 | 目标用户群体配置（详见第四章） |
| `active_begin` | string | 是 | 活动开始时间，格式 `"YYYY-MM-DD HH:mm:ss"` |
| `active_end` | string | 否 | 活动结束时间。非长期有效时传 `YYYY-MM-DD HH:mm:ss`；长期有效时传 `"0"` 或不传 |
| `name` | string | 是 | 活动名称，仅后台管理使用，最长 60 字符 |
| `rebate_id` | int | 否 | 关联满减活动 ID。非满减类型弹窗传 `0`；满减类型传对应 ID（获取流程详见下方"rebate_id 字段解释"） |

### type 字段枚举值

| 值 | 说明 |
| :--- | :--- |
| `subscribe_1` | 订阅弹窗 - 样式一 |
| `subscribe_2` | 订阅弹窗 - 样式二 |
| `subscribe_3` | 订阅弹窗 - 样式三 |
| `hold_customer` | 顾客挽留弹窗 |
| `hold_cart` | 购物车挽留弹窗 |
| `limit_sale` | 限时促销 |
| `holiday_discount` | 假期折扣 |
| `campaign_marketing` | 营销活动 |
| `campaign_discount` | 折扣活动 |
| `campaign_rebate` | 满减活动 |

> **注意**：每种类型的 `diy_style` 具体字段值有差异，创建时请务必参照"五、完整请求示例"中对应类型的结构来构造数据。

### rebate_id 字段解释

关联满减活动 ID。非满减类型弹窗传 `0`；满减类型传对应 ID。

如果满减类型需要得到对应 ID，需要两步：

**第一步**：调用接口"满减活动类型"接口：[满减活动-类型](../rebate/types.md)，得到满减活动类型列表。

返回数据如下：

| 参数名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `text` | string | 活动名称 |
| `code` | int | code 值 |

```json
[
    {
        "text": "满额减元",
        "code": 1
    },
    {
        "text": "满M件N折(满件打折)",
        "code": 2
    },
    {
        "text": "第M件N折(满件打折)",
        "code": 3
    },
    {
        "text": "满件减元",
        "code": 4
    },
    {
        "text": "满额打折",
        "code": 5
    }
]
```

**第二步**：调用接口"满减活动列表"接口：[满减活动-列表](../rebate/list.md)

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| rebate_status | int | 是 | 固定传 2：1未开始，2进行中，3已结束 |
| isAll | string | 是 | 固定传 1 |
| pageNum | int | 是 | 固定传 1 |
| pageSize | object | 是 | 每页 999 个数据 |
| rebate_type | object | 是 | [满减活动-类型](../rebate/types.md) 接口返回的 index 为 0 的 code 值 |

返回数据如下：

```json
{
    "list": [
        {
            "id": 44,
            "shop_id": 15,
            "name": "满减活动",
            "status": 1,
            "begin_at": "2026-08-03 10:42:56",
            "end_at": 0,
            "is_long_time": 1,
            "rebate_type": 1,
            "rebate_content": {
                "rules": [
                    {
                        "buy_amount": "333",
                        "discount_amount": "33"
                    }
                ],
                "not_has_top": 1
            },
            "product_type": 3,
            "product_value": [7150, 7149, 7148, 7147, 7146],
            "product_sort": 1,
            "banner_image": "",
            "banner_image_show_type": 2,
            "banner_text_color_type": 1,
            "banner_text_color_value": {
                "timeType": 2,
                "text_color": "#ffffff",
                "countdown_background_color": "#FFF3CB",
                "countdown_text_color": "#000000",
                "remind_copy_background_color": "#FFF8E3",
                "remind_copy_text_color": "#E70649",
                "underpainting_color1": "#FF4848",
                "underpainting_color2": "#FF0D7D"
            },
            "popup_status": 2,
            "global_banner_status": 2,
            "global_banner_show_type": 0,
            "global_banner_color_type": 1,
            "global_banner_color_value": {
                "text_color": "#ffffff",
                "underpainting_color1": "#FF4848",
                "underpainting_color2": "#FF0D7D"
            },
            "product_detail_color_type": 1,
            "product_detail_color_value": [],
            "created_at": "2026-08-03 10:43:13",
            "updated_at": "2026-08-03 12:01:55",
            "campaign_status": 2
        }
    ],
    "total": 1,
    "pageSize": 20,
    "totalPage": 1
}
```

选择满减活动列表 list 里的数据，譬如选择 `list[0].id`，将 id 加入到 `rebate_id`。

## 二、diy_style — 样式与内容配置

### 2.1 global — 全局样式

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `device` | int | 是 | 显示设备：`1`-PC+手机，`2`-仅手机，`3`-仅PC |
| `bg_color` | string | 是 | 遮罩层背景色，支持十六进制或 RGBA，如 `"rgba(0,0,0,0.6)"` |
| `width` | int | 是 | 弹窗宽度（像素），取值范围 `300` ~ `980` |
| `manual_control` | int | 是 | 固定传 `1`，用于商城下手动控制订阅前后状态 |

> **注意**：`subscribe_3` 类型额外支持 `logo` 字段（店铺 logo）；`limit_sale`、`holiday_discount`、`campaign_marketing`、`campaign_discount`、`campaign_rebate` 类型的 `global` 中没有 `manual_control` 字段（见第五章节的类型示意）。

示例：

```json
"global": {
    "device": 1,
    "bg_color": "rgba(0, 0, 0, 0.6)",
    "width": 610,
    "manual_control": 1
}
```

### 2.2 before — 订阅前/提交前配置

#### 2.2.1 通用字段（所有弹窗类型均支持）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | object | 是 | 标题配置：`{"name": "文本", "lang_params": {}}` |
| `title_color` | string | 是 | 标题文字颜色，如 `"#000000"` |
| `description` | object | 是 | 描述配置：`{"name": "文本", "lang_params": {}}` |
| `description_color` | string | 是 | 描述文字颜色 |
| `bg_color` | string | 是 | 弹窗内部背景色 |
| `bg_image` | string | 否 | 背景图片 URL，空字符串表示无图 |
| `bg_image_size` | int | 否 | 背景图样式：`1`-自动，`2`-填充，`3`-拉伸，`4`-平铺 |
| `bg_image_align` | string | 否 | 背景图对齐方式：`center`，`left-top`，`right-top`，`left-bottom`，`right-bottom` |
| `input_bg_color` | string | 是 | 输入框背景色 |
| `input_text_color` | string | 是 | 输入框文字颜色 |
| `input_border_color` | string | 是 | 输入框边框颜色 |
| `subscribe_text` | object | 是 | 订阅/提交按钮文字：`{"name": "文本", "lang_params": {}}` |
| `subscribe_text_color` | string | 是 | 订阅按钮文字颜色 |
| `subscribe_bg_color` | string | 是 | 订阅按钮背景色 |
| `subscribe_border_color` | string | 是 | 订阅按钮边框颜色 |
| `nothanks_text` | object | 否 | "不用了"按钮文字：`{"name": "文本", "lang_params": {}}` |
| `nothanks_color` | string | 否 | "不用了"按钮文字颜色 |

#### 2.2.2 订阅弹窗专属字段（subscribe_2 / subscribe_3）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `cancel_text` | object | 否 | 取消按钮文字：`{"name": "文本", "lang_params": {}}` |
| `cancel_text_color` | string | 否 | 取消按钮文字颜色 |
| `cancel_underline_color` | string | 否 | 取消按钮下划线颜色 |
| `bg_style` | int | 否 | 背景图样式：`1`-自适应，`2`-填充，`3`-拉伸，`4`-平铺（仅 subscribe_2 使用） |
| `bg_align` | int | 否 | 背景图对齐：`1`-居中，`2`-左上，`3`-左下，`4`-右上，`5`-右下（仅 subscribe_2 使用） |

#### 2.2.3 顾客挽留弹窗专属字段（hold_customer / hold_cart）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `get_code_text` | object | 是 | "获取代码"按钮文字：`{"name": "文本", "lang_params": {}}` |
| `get_code_text_color` | string | 是 | "获取代码"按钮文字颜色 |
| `get_code_bg_color` | string | 是 | "获取代码"按钮背景色 |
| `get_code_border_color` | string | 是 | "获取代码"按钮边框颜色 |
| `no_thanks_text` | object | 是 | "不用了"按钮文字：`{"name": "文本", "lang_params": {}}` |
| `no_thanks_text_color` | string | 是 | "不用了"按钮文字颜色 |
| `message_box_color` | string | 否 | 消息框颜色（仅 `hold_customer`） |

#### 2.2.4 限时促销专属字段（limit_sale）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content_color` | string | 否 | 内容区域背景色 |
| `content_image` | string | 否 | 内容区域背景图片 URL |
| `content_style` | int | 否 | 内容区域背景图样式：`1`-自适应，`2`-填充，`3`-拉伸，`4`-平铺 |
| `content_align` | string | 否 | 内容区域背景图对齐方式 |
| `countdown_type` | int | 是 | 倒计时类型：`1`-固定时长（秒），`2`-结束时间（时间戳） |
| `countdown_time` | int | 是 | 倒计时值，根据 `countdown_type` 类型传对应值 |
| `countdown_bg_color` | string | 是 | 倒计时背景色 |
| `countdown_text_color` | string | 是 | 倒计时文字颜色 |
| `coupon_info` | object | 否 | 优惠券信息：`{"id": "", "code": "", "name": ""}`（获取方式见 2.5 节） |
| `coupon_color` | string | 否 | 优惠券文字颜色 |
| `shop_now_text` | object | 是 | "立即购买"按钮文字：`{"name": "文本", "lang_params": {}}` |
| `shop_now_text_color` | string | 是 | 按钮文字颜色 |
| `shop_now_bg_color` | string | 是 | 按钮背景色 |
| `shop_now_border_color` | string | 是 | 按钮边框颜色 |
| `shop_now_url` | object | 否 | 跳转链接配置（见 2.4 节） |

#### 2.2.5 假期折扣 / 营销活动专属字段（holiday_discount / campaign_marketing）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `shop_now_text` | object | 是 | "立即购买"按钮文字：`{"name": "文本", "lang_params": {}}` |
| `shop_now_text_color` | string | 是 | 按钮文字颜色 |
| `shop_now_bg_color` | string | 是 | 按钮背景色 |
| `shop_now_border_color` | string | 是 | 按钮边框颜色 |
| `coupon_info` | object | 否 | 优惠券信息（holiday_discount 支持）：`{"id": "", "code": "", "name": ""}`（获取方式见 2.5 节） |
| `coupon_color` | string | 否 | 优惠券文字颜色（holiday_discount 支持） |
| `shop_now_url` | object | 否 | 跳转链接配置（见 2.4 节） |

#### 2.2.6 折扣活动专属字段（campaign_discount）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content_bg_image` | string | 否 | 内容区域背景图片 URL |
| `content_bg_color` | string | 否 | 内容区域背景色 |
| `content_bg_style` | int | 否 | 背景图样式：`1`-自适应，`2`-填充，`3`-拉伸，`4`-平铺 |
| `content_bg_align` | string | 否 | 背景图对齐方式 |
| `coupon_info` | object | 否 | 优惠券信息：`{"id": "", "code": "", "name": ""}`（获取方式见 2.5 节） |
| `coupon_color` | string | 否 | 优惠券文字颜色 |
| `shop_now_text` | object | 是 | "立即购买"按钮文字 |
| `shop_now_text_color` | string | 是 | 按钮文字颜色 |
| `shop_now_bg_color` | string | 是 | 按钮背景色 |
| `shop_now_border_color` | string | 是 | 按钮边框颜色 |
| `shop_now_url` | object | 否 | 跳转链接配置（见 2.4 节） |

#### 2.2.7 满减活动专属字段（campaign_rebate）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `rebate_id` | string | 是 | 关联的满减活动 ID（获取流程见上文"rebate_id 字段解释"） |
| `rebate_info` | object | 否 | 满减活动详情（前端展示用，保存时不传） |
| `bg_color1` | string | 是 | 渐变背景色-起始 |
| `bg_color2` | string | 是 | 渐变背景色-结束 |
| `tip_msg` | object | 是 | 提示文字配置：`{"name": "文本", "lang_params": {}}` |
| `tip_msg_color` | string | 是 | 提示文字颜色 |
| `coupon_bg_color` | string | 是 | 优惠券背景色 |
| `coupon_color` | string | 是 | 优惠券-优惠金额文字颜色 |
| `coupon_color2` | string | 是 | 优惠券-优惠条件文字颜色 |
| `shop_now_text` | object | 是 | "全部收集"按钮文字 |
| `shop_now_text_color` | string | 是 | 按钮文字颜色 |
| `shop_now_bg_color` | string | 是 | 按钮背景色 |
| `shop_now_url` | object | 否 | 跳转链接配置（见 2.4 节） |

### 2.3 after — 订阅后/提交后配置

#### 2.3.1 通用字段

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | object | 是 | 标题配置：`{"name": "文本", "lang_params": {}}` |
| `title_color` | string | 是 | 标题文字颜色 |
| `description` | object | 是 | 描述配置：`{"name": "文本", "lang_params": {}}` |
| `description_color` | string | 是 | 描述文字颜色 |
| `bg_color` | string | 是 | 弹窗内部背景色 |
| `bg_image` | string | 否 | 背景图片 URL |
| `bg_image_size` | int | 否 | 背景图样式：`1`-自动，`2`-填充，`3`-拉伸，`4`-平铺 |
| `bg_image_align` | string | 否 | 背景图对齐方式 |
| `coupon_info` | object | 否 | 优惠券信息：`{"id": "", "code": "", "name": ""}`（获取方式见 2.5 节） |
| `coupon_color` | string | 否 | 优惠券文字颜色 |
| `continue_text` | object | 否 | "继续购物"按钮文字：`{"name": "文本", "lang_params": {}}` |
| `continue_text_color` | string | 否 | "继续购物"按钮文字颜色 |
| `continue_bg_color` | string | 否 | "继续购物"按钮背景色 |
| `continue_border_color` | string | 否 | "继续购物"按钮边框颜色 |
| `continue_url` | object | 否 | 跳转链接配置（见 2.4 节） |

#### 2.3.2 各类型特有字段差异

| 弹窗类型 | 特有字段 | 说明 |
| :--- | :--- | :--- |
| `subscribe_2` | `bg_style`, `bg_align`, `shop_now_text`, `shop_now_text_color`, `shop_now_bg_color`, `shop_now_border_color`, `shop_now_url` | 使用 `shop_now_*` 替代 `continue_*` |
| `subscribe_3` | 同上 | 同上 |
| `hold_customer` | `coupon_bg_color`, `shop_now_text`, `shop_now_text_color`, `shop_now_bg_color`, `shop_now_border_color`, `shop_now_url` | 额外支持优惠券背景色 |
| `hold_cart` | `coupon_bg_color`, `shop_now_text`, `shop_now_text_color`, `shop_now_bg_color`, `shop_now_border_color`, `shop_now_url` | 同上 |
| `limit_sale` | 仅使用 `shop_now_*` 系列 | 无 `continue_*` 系列（且该类型无 after，见类型示意） |
| `holiday_discount` | 仅使用 `shop_now_*` 系列 | 无 `continue_*` 系列（且该类型无 after，见类型示意） |
| `campaign_marketing` | 仅使用 `shop_now_*` 系列 | 无 `continue_*` 系列（且该类型无 after，见类型示意） |
| `campaign_discount` | 仅使用 `shop_now_*` 系列 | 无 `continue_*` 系列（且该类型无 after，见类型示意） |
| `campaign_rebate` | 仅使用 `shop_now_*` 系列 | 无 `continue_*` 系列（且该类型无 after，见类型示意） |

> **重要**：`limit_sale`、`holiday_discount`、`campaign_marketing`、`campaign_discount`、`campaign_rebate` 这 5 种类型**只有 `before`，没有 `after`**；`subscribe_1/2/3`、`hold_customer`、`hold_cart` 这 5 种类型**同时有 `before` 和 `after`**。请务必对照第五章节的类型示意确认。

### 2.4 跳转链接配置（url 对象）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `url_type` | string | 否 | 链接类型（如 `"product"`, `"collection"`, `"page"` 等） |
| `url_value` | string | 否 | 链接值（URL 路径或 ID） |
| `object_id` | string | 否 | 关联对象 ID |
| `object_title` | string | 否 | 关联对象标题 |

### 2.5 coupon_info 字段优惠券信息

`coupon_info` 里的值需要通过**弹窗公告-优惠券列表** API 接口：`/coupon/manage/get-all-active-list` 得到优惠券列表，选中优惠券后，填充到 `coupon_info` 里。接口返回数据格式如下：

```json
[
    {
        "id": 72,
        "code": "AUTO",
        "title": "waimaoya"
    },
    {
        "id": 71,
        "code": "AUTO",
        "title": "waimaoya"
    },
    {
        "id": 70,
        "code": "LX4ABQ14",
        "title": "terry coupon"
    },
    {
        "id": 69,
        "code": "LX4ABQ14",
        "title": "terry coupon"
    }
]
```

| 参数名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | int | 优惠券 id，对应 `coupon_info.id` |
| `code` | string | 优惠券 code 码，对应 `coupon_info.code` |
| `title` | string | 优惠券名称，对应 `coupon_info.name` |

## 三、trigger_condition — 触发与展示逻辑配置

> **全类型通用**：10 种弹窗类型的 `trigger_condition` JSON 结构完全一样，可直接复制本节的通用示例使用，无需根据弹窗类型调整。

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `page_view_type` | int | 是 | 展示页面范围：`1`-全部页面，`2`-指定页面 |
| `specify_page` | object | 条件 | 当 `page_view_type=2` 时必填（见 3.1 节） |
| `trigger_type` | int | 是 | 触发时机：`1`-进入页面，`2`-离开页面（仅 PC 端生效） |
| `delay_type` | int | 是 | 延迟类型：`1`-不延迟，`2`-延迟弹出 |
| `delay_value` | int | 条件 | 当 `delay_type=2` 时必填，延迟秒数（1~10 秒） |
| `frequency_type` | int | 是 | 展示频次：`1`-每次访问，`2`-每天1次，`3`-每X天1次，`4`-每X周1次，`5`-每月1次 |
| `frequency_value` | int | 条件 | 当 `frequency_type=3` 或 `4` 时必填，表示天数或周数 |
| `stop` | array | 是 | 停止条件数组（见 3.2 节） |

### 3.1 specify_page — 指定页面配置

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `page_type` | array | 否 | 按页面类型指定，可选值：`home`-首页，`collection`-专辑详情页，`product`-商品详情页，`cart`-购物车，`discount`-优惠码活动页，`other`-其他页面 |
| `url` | array | 否 | 按 URL 指定，最多 10 条（见下方） |

**url 数组元素结构：**

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | int | 是 | 匹配类型：`1`-包含，`2`-等于 |
| `url_key` | string | 是 | URL 匹配关键词或完整路径 |

### 3.2 stop — 停止条件数组元素

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | int | 是 | 停止条件类型：`1`-弹出X次后停止，`2`-用户关闭后停止，`3`-用户参与活动后停止 |
| `value` | int | 条件 | 当 `type=1` 时必填，表示弹出多少次后停止；`type=2/3` 时传空字符串 `""` 或不传 |

## 四、target_customer — 目标用户配置

> **全类型通用**：10 种弹窗类型的 `target_customer` JSON 结构完全一样，可直接复制本节的通用示例使用，无需根据弹窗类型调整。

该数组固定包含 **3 个**元素，分别控制不同维度的用户筛选条件。

### 4.1 元素一：是否订阅（type=1）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | int | 是 | 固定 `1` |
| `value` | int | 是 | `1`-无限制，`2`-未订阅，`3`-已订阅 |

### 4.2 元素二：是否登录（type=2）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | int | 是 | 固定 `2` |
| `value` | int | 是 | `1`-无限制，`2`-未登录，`3`-已登录 |

### 4.3 元素三：购物车商品个数（type=3）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | int | 是 | 固定 `3` |
| `value_type` | int | 是 | `1`-无限制，`2`-自定义数量范围 |
| `value_begin` | int | 条件 | 当 `value_type=2` 时有效，数量下限（可为空） |
| `value_end` | int | 条件 | 当 `value_type=2` 时有效，数量上限（可为空） |

## 五、完整请求示例

> 以下为 10 种弹窗类型的完整 POST 请求体示例（含注释说明）。创建对应类型弹窗时，直接复制对应示例，修改文字、颜色、链接等即可提交。

### 5.1 订阅弹窗-样式一（subscribe_1）

```json
{
    "type": "subscribe_1",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 610,
            "manual_control": 1
        },
        "before": {
            "title": {
                "name": "Subscribe for Newsletter",
                "lang_params": {}
            },
            "description": {
                "name": "Join our email list to receive updates and exclusive offers directly in your inbox.",
                "lang_params": {}
            },
            "subscribe_text": {
                "name": "subscribe",
                "lang_params": {}
            },
            "nothanks_text": {
                "name": "No thanks",
                "lang_params": {}
            },
            "title_color": "#000000",
            "bg_color": "#FFFFFF",
            "description_color": "#999999",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "input_bg_color": "#FFFFFF",
            "input_text_color": "#333333",
            "input_border_color": "#000000",
            "subscribe_text_color": "#FFFFFF",
            "subscribe_bg_color": "#000000",
            "subscribe_border_color": "#000000",
            "nothanks_color": "#000000"
        },
        "after": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "Thank you for subscribing",
                "lang_params": {}
            },
            "title_color": "#000000",
            "description": {
                "name": "We look forward to keeping you posted.",
                "lang_params": {}
            },
            "description_color": "#000000",
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "coupon_color": "#D80000",
            "continue_text": {
                "name": "Continue Shopping",
                "lang_params": {}
            },
            "continue_text_color": "#FFFFFF",
            "continue_bg_color": "#000000",
            "continue_border_color": "#000000",
            "continue_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "订阅弹窗",
    "rebate_id": 0
}
```

### 5.2 订阅弹窗-样式二（subscribe_2）

```json
{
    "type": "subscribe_2",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 610,
            "manual_control": 1
        },
        "before": {
            "bg_color": "#AA2220",
            "bg_image": "",
            "bg_style": 1,
            "bg_align": 1,
            "title": {
                "name": "Join us now",
                "lang_params": {}
            },
            "description": {
                "name": "Join our email list and get discounts！",
                "lang_params": {}
            },
            "subscribe_text": {
                "name": "SUBMIT",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "input_bg_color": "#FFFFFF",
            "input_text_color": "#333333",
            "input_border_color": "#CCCCCC",
            "subscribe_text_color": "#FFFFFF",
            "subscribe_bg_color": "#000000",
            "subscribe_border_color": "#000000"
        },
        "after": {
            "bg_color": "#AA2220",
            "bg_image": "",
            "bg_style": 1,
            "bg_align": 1,
            "title": {
                "name": "Thank You！",
                "lang_params": {}
            },
            "description": {
                "name": "You can use your discount code right now!",
                "lang_params": {}
            },
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "coupon_color": "#000000",
            "shop_now_text": {
                "name": "SHOP NOW",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#000000",
            "shop_now_border_color": "#000000",
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "订阅弹窗-样式二",
    "rebate_id": 0
}
```

### 5.3 订阅弹窗-样式三（subscribe_3）

```json
{
    "type": "subscribe_3",
    "status": 1,
    "diy_style": {
        "global": {
            "logo": "",
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 820,
            "manual_control": 1
        },
        "before": {
            "bg_color": "#000000",
            "bg_image": "",
            "bg_image_size": 2,
            "bg_image_align": "",
            "title": {
                "name": "Join us now",
                "lang_params": {}
            },
            "description": {
                "name": "Join our email list and get discounts！",
                "lang_params": {}
            },
            "subscribe_text": {
                "name": "Get coupon code",
                "lang_params": {}
            },
            "cancel_text": {
                "name": "No, thanks",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "input_bg_color": "#FFFFFF",
            "input_text_color": "#333333",
            "input_border_color": "#CCCCCC",
            "subscribe_text_color": "#FFFFFF",
            "subscribe_bg_color": "#980000",
            "subscribe_border_color": "#980000",
            "cancel_text_color": "#FFFFFF",
            "cancel_underline_color": "#980000"
        },
        "after": {
            "bg_color": "#000000",
            "bg_image": "",
            "bg_image_size": 2,
            "bg_image_align": "",
            "title": {
                "name": "Thank You！",
                "lang_params": {}
            },
            "description": {
                "name": "You can use your discount code right now!",
                "lang_params": {}
            },
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "coupon_color": "#000000",
            "shop_now_text": {
                "name": "SHOP NOW",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#980000",
            "shop_now_border_color": "#980000",
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "订阅弹窗-样式三",
    "rebate_id": 0
}
```

### 5.4 顾客挽留弹窗（hold_customer）

```json
{
    "type": "hold_customer",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 740,
            "manual_control": 1
        },
        "before": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "10% OFF",
                "lang_params": {}
            },
            "description": {
                "name": "Sorry to see you're leaving , enter your email and you will receive",
                "lang_params": {}
            },
            "get_code_text": {
                "name": "Get Code",
                "lang_params": {}
            },
            "no_thanks_text": {
                "name": "No thanks",
                "lang_params": {}
            },
            "description_color": "#000000",
            "title_color": "#CF2323",
            "message_box_color": "#000000",
            "input_bg_color": "#FFFFFF",
            "input_text_color": "#000000",
            "input_border_color": "#000000",
            "get_code_text_color": "#FFFFFF",
            "get_code_bg_color": "#000000",
            "get_code_border_color": "#000000",
            "no_thanks_text_color": "#000000"
        },
        "after": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "THANKS",
                "lang_params": {}
            },
            "description": {
                "name": "HERE'S YOUR COUPON CODE",
                "lang_params": {}
            },
            "coupon_color": "#D80000",
            "coupon_bg_color": "#FDF2F2",
            "shop_now_text": {
                "name": "No thanks",
                "lang_params": {}
            },
            "title_color": "#000000",
            "description_color": "#D42020",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#000000",
            "shop_now_border_color": "#000000",
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 2,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 1,
                "value": "3"
            },
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "顾客挽留弹窗",
    "rebate_id": 0
}
```

> **hold_customer 要点**：默认触发时机为**离开页面**（`trigger_type=2`），停止条件默认为**弹出 3 次后 + 参与活动后**（stop 数组含 type=1 value="3" 和 type=3 两项）。

### 5.5 购物车挽留弹窗（hold_cart）

```json
{
    "type": "hold_cart",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 404,
            "manual_control": 1
        },
        "before": {
            "bg_color": "#029CDE",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "WAIT",
                "lang_params": {}
            },
            "description": {
                "name": "Sign up to get exclusive offers and great content before your go.",
                "lang_params": {}
            },
            "get_code_text": {
                "name": "Get Code",
                "lang_params": {}
            },
            "no_thanks_text": {
                "name": "No thanks",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "input_bg_color": "#FFFFFF",
            "input_text_color": "#000000",
            "input_border_color": "#FFFFFF",
            "get_code_text_color": "#000000",
            "get_code_bg_color": "#FFFFFF",
            "get_code_border_color": "#FFFFFF",
            "no_thanks_text_color": "#FFFFFF"
        },
        "after": {
            "bg_color": "#029CDE",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "THANKS",
                "lang_params": {}
            },
            "description": {
                "name": "Here's Your Coupon Code",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "coupon_color": "#FFFFFF",
            "coupon_bg_color": "rgba(255,255,255,0)",
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            },
            "shop_now_text": {
                "name": "Continue Shopping",
                "lang_params": {}
            },
            "shop_now_text_color": "#000000",
            "shop_now_bg_color": "#FFFFFF",
            "shop_now_border_color": "#FFFFFF"
        }
    },
    "trigger_condition": {
        "page_view_type": 2,
        "specify_page": {
            "page_type": ["cart"],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 2,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 1,
                "value": "3"
            },
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "购物车挽留弹窗",
    "rebate_id": 0
}
```

> **hold_cart 要点**：默认指定页面为购物车（`page_view_type=2`、`page_type: ["cart"]`），触发时机为**离开页面**（`trigger_type=2`），停止条件为**弹出 3 次后 + 参与活动后**。

### 5.6 限时促销（limit_sale）

```json
{
    "type": "limit_sale",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 550
        },
        "before": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "content_color": "#B70F02",
            "content_image": "",
            "content_style": 1,
            "content_align": "center",
            "title": {
                "name": "FLASH SALE",
                "lang_params": {}
            },
            "description": {
                "name": "Instantly save an extra 10% OFF",
                "lang_params": {}
            },
            "shop_now_text": {
                "name": "SHOP NOW",
                "lang_params": {}
            },
            "countdown_type": 1,
            "countdown_time": 900,
            "countdown_bg_color": "#FFFFFF",
            "countdown_text_color": "#000000",
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "coupon_color": "#B70000",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#000000",
            "shop_now_border_color": "#000000",
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "限时促销",
    "rebate_id": 0
}
```

> **limit_sale 要点**：`global` 中**没有** `manual_control` 字段；**只有 before 没有 after**；含倒计时字段（`countdown_type` 固定时长秒数 / 结束时间戳，`countdown_time` 按类型传对应值）。

### 5.7 假期折扣（holiday_discount）

```json
{
    "type": "holiday_discount",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 560
        },
        "before": {
            "bg_color": "#212121",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "HOLIDAY SALE",
                "lang_params": {}
            },
            "description": {
                "name": "Use code at check out,all iteams 30% off",
                "lang_params": {}
            },
            "shop_now_text": {
                "name": "SHOP NOW",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "coupon_color": "#FFFFFF",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#D0021B",
            "shop_now_border_color": "#D0021B",
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "假期折扣",
    "rebate_id": 0
}
```

### 5.8 营销活动（campaign_marketing）

```json
{
    "type": "campaign_marketing",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 370
        },
        "before": {
            "bg_color": "#FF6960",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "HOLIDAY SALE",
                "lang_params": {}
            },
            "description": {
                "name": "Buy 2 items' save $15 <br/> Buy 3 items' save $25 <br/> Buy 4 items' save $50",
                "lang_params": {}
            },
            "shop_now_text": {
                "name": "SHOP NOW",
                "lang_params": {}
            },
            "title_color": "#FFFFFF",
            "description_color": "#FFFFFF",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#000000",
            "shop_now_border_color": "#000000",
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "营销活动",
    "rebate_id": 0
}
```

### 5.9 折扣活动（campaign_discount）

```json
{
    "type": "campaign_discount",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 600
        },
        "before": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "content_bg_image": "",
            "content_bg_color": "#EFEFEF",
            "content_bg_style": 1,
            "content_bg_align": "center",
            "title": {
                "name": "ALL items 50% off",
                "lang_params": {}
            },
            "coupon_info": {
                "id": "",
                "code": "",
                "name": ""
            },
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            },
            "shop_now_text": {
                "name": "SHOP NOW",
                "lang_params": {}
            },
            "title_color": "#000000",
            "coupon_color": "#000000",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#FF847D",
            "shop_now_border_color": "#FF847D"
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "折扣活动",
    "rebate_id": 0
}
```

### 5.10 满减活动（campaign_rebate）

```json
{
    "type": "campaign_rebate",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 620
        },
        "before": {
            "bg_color1": "#FF704F",
            "bg_color2": "#FF274B",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "SPECIAL OFFER",
                "lang_params": {}
            },
            "tip_msg": {
                "name": "*Discounts would automatically apply when placing an order",
                "lang_params": {}
            },
            "shop_now_text": {
                "name": "COLLECT ALL",
                "lang_params": {}
            },
            "rebate_id": "10001",
            "rebate_info": {},
            "shop_now_url": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            },
            "title_color": "#fefffe",
            "coupon_bg_color": "#FFFBF2",
            "coupon_color": "#FF2F4B",
            "coupon_color2": "#b06410",
            "shop_now_text_color": "#FF0022",
            "shop_now_bg_color": "#FFF3BE",
            "tip_msg_color": "#FFFFFF"
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 1
        },
        {
            "type": 2,
            "value": 1
        },
        {
            "type": 3,
            "value_type": 1,
            "value_begin": 1,
            "value_end": ""
        }
    ],
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "name": "满减活动",
    "rebate_id": 44
}
```

> **campaign_rebate 要点**：顶层 `rebate_id` 与 `diy_style.before.rebate_id` 都需要填写满减活动 ID；`global` 中**没有** `manual_control`；**只有 before 没有 after**。

### 5.11 编辑时请求示例（带 id）

```json
{
    "id": 12345,
    "type": "hold_customer",
    "status": 1,
    "diy_style": {
        "global": {
            "device": 1,
            "bg_color": "rgba(0, 0, 0, 0.6)",
            "width": 740,
            "manual_control": 1
        },
        "before": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "15% OFF",
                "lang_params": {}
            },
            "description": {
                "name": "Sorry to see you're leaving , enter your email and you will receive",
                "lang_params": {}
            },
            "get_code_text": {
                "name": "Get Code",
                "lang_params": {}
            },
            "no_thanks_text": {
                "name": "No thanks",
                "lang_params": {}
            },
            "description_color": "#000000",
            "title_color": "#CF2323",
            "message_box_color": "#000000",
            "input_bg_color": "#FFFFFF",
            "input_text_color": "#000000",
            "input_border_color": "#000000",
            "get_code_text_color": "#FFFFFF",
            "get_code_bg_color": "#000000",
            "get_code_border_color": "#000000",
            "no_thanks_text_color": "#000000"
        },
        "after": {
            "bg_color": "#FFFFFF",
            "bg_image": "",
            "bg_image_size": 1,
            "bg_image_align": "center",
            "title": {
                "name": "THANKS",
                "lang_params": {}
            },
            "description": {
                "name": "HERE'S YOUR COUPON CODE",
                "lang_params": {}
            },
            "coupon_color": "#D80000",
            "coupon_bg_color": "#FDF2F2",
            "shop_now_text": {
                "name": "Shop Now",
                "lang_params": {}
            },
            "title_color": "#000000",
            "description_color": "#D42020",
            "shop_now_text_color": "#FFFFFF",
            "shop_now_bg_color": "#000000",
            "shop_now_border_color": "#000000",
            "coupon_info": {
                "id": "c10001",
                "code": "SAVE15",
                "name": "15% Off Coupon"
            },
            "shop_now_url": {
                "url_type": "collection",
                "url_value": "/collections/all",
                "object_id": "1",
                "object_title": "All Products"
            }
        }
    },
    "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
            "page_type": [],
            "url": [
                {
                    "type": 1,
                    "url_key": ""
                }
            ]
        },
        "trigger_type": 2,
        "delay_type": 2,
        "delay_value": 5,
        "frequency_type": 3,
        "frequency_value": 7,
        "stop": [
            {
                "type": 1,
                "value": "3"
            },
            {
                "type": 3,
                "value": ""
            }
        ]
    },
    "target_customer": [
        {
            "type": 1,
            "value": 2
        },
        {
            "type": 2,
            "value": 2
        },
        {
            "type": 3,
            "value_type": 2,
            "value_begin": 1,
            "value_end": 5
        }
    ],
    "active_begin": "2026-08-01 00:00:00",
    "active_end": "2026-12-31 23:59:59",
    "name": "顾客挽留弹窗-618活动",
    "rebate_id": 0
}
```

> **编辑示例要点**：带 `id` 字段（编辑时必传）；展示了更多可选配置——延迟弹出（`delay_type=2`、`delay_value=5`）、每 7 天 1 次（`frequency_type=3`、`frequency_value=7`）、目标用户自定义购物车数量范围（`value_type=2`、1~5 件）、优惠券信息填充（`coupon_info`）等。

## 六、弹窗类型默认配置速查表

以下为各弹窗类型的**核心默认配置**，供参考：

| 类型 | 默认宽度(px) | 默认触发时机 | 默认停止条件 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| `subscribe_1` | 610 | 进入页面 | 参与活动后 | 标准订阅样式 |
| `subscribe_2` | 610 | 进入页面 | 参与活动后 | 红色主题订阅 |
| `subscribe_3` | 820 | 进入页面 | 参与活动后 | 大尺寸订阅 |
| `hold_customer` | 740 | **离开页面** | 弹出3次后 + 参与活动后 | 顾客挽留 |
| `hold_cart` | 404 | **离开页面** | 弹出3次后 + 参与活动后 | 购物车挽留，指定购物车页面 |
| `limit_sale` | 550 | 进入页面 | 无默认停止条件 | 含倒计时功能 |
| `holiday_discount` | 560 | 进入页面 | 无默认停止条件 | 假期促销 |
| `campaign_marketing` | 370 | 进入页面 | 无默认停止条件 | 小尺寸营销 |
| `campaign_discount` | 600 | 进入页面 | 无默认停止条件 | 折扣活动 |
| `campaign_rebate` | 620 | 进入页面 | 无默认停止条件 | 需关联满减活动 ID |

## 七、字段类型速查总表

| 字段路径 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | int | 弹窗 ID（编辑时必传） |
| `type` | string | 弹窗类型标识 |
| `status` | int | 状态（固定 `1`） |
| `diy_style.global.device` | int | `1`-PC+手机，`2`-手机，`3`-PC |
| `diy_style.global.bg_color` | string | 遮罩层颜色（RGBA/十六进制） |
| `diy_style.global.width` | int | 弹窗宽度（300-980） |
| `diy_style.global.manual_control` | int | 固定 `1` |
| `diy_style.before.*.name` | string | 各文本内容（支持多语言） |
| `diy_style.before.*.color` | string | 各颜色值（十六进制/RGBA） |
| `diy_style.before.bg_image` | string | 背景图片 URL |
| `diy_style.before.bg_image_size` | int | `1`-自动，`2`-填充，`3`-拉伸，`4`-平铺 |
| `diy_style.before.bg_image_align` | string | `center`/`left-top`/`right-top`/`left-bottom`/`right-bottom` |
| `diy_style.after.coupon_info` | object | `{id, code, name}`（通过优惠券列表接口获取） |
| `diy_style.after.continue_url` / `shop_now_url` | object | `{url_type, url_value, object_id, object_title}` |
| `trigger_condition.page_view_type` | int | `1`-全部页面，`2`-指定页面 |
| `trigger_condition.specify_page.page_type` | array | 页面类型数组 |
| `trigger_condition.specify_page.url` | array | URL 规则数组 |
| `trigger_condition.trigger_type` | int | `1`-进入页面，`2`-离开页面 |
| `trigger_condition.delay_type` | int | `1`-不延迟，`2`-延迟 |
| `trigger_condition.delay_value` | int | 延迟秒数（1-10） |
| `trigger_condition.frequency_type` | int | `1`-每次，`2`-每天，`3`-每X天，`4`-每X周，`5`-每月 |
| `trigger_condition.frequency_value` | int | 频次数值（当 type=3/4 时） |
| `trigger_condition.stop[].type` | int | `1`-弹出次数，`2`-关闭后，`3`-参与活动后 |
| `trigger_condition.stop[].value` | int | 停止条件值 |
| `target_customer[].type` | int | `1`-订阅，`2`-登录，`3`-购物车数量 |
| `target_customer[].value` | int | `1`-无限制，`2`-否，`3`-是 |
| `target_customer[].value_type` | int | `1`-无限制，`2`-自定义范围（仅 type=3） |
| `target_customer[].value_begin` | int | 数量下限（仅 type=3, value_type=2） |
| `target_customer[].value_end` | int | 数量上限（仅 type=3, value_type=2） |
| `active_begin` | string | 开始时间 `"YYYY-MM-DD HH:mm:ss"` |
| `active_end` | string | 结束时间：非长期有效为字符串时间，长期有效为 `"0"` |
| `name` | string | 活动名称（最长 60 字符） |
| `rebate_id` | int | 满减活动 ID，非满减传 `0` |

## 配色自动生成规则（重要）

**触发场景**：创建/更新弹窗公告时，用户没有指定具体颜色（`diy_style` 中的颜色值 未提供，或 `*_color_type=1` 使用默认）→ 必须按本规则先从「模版装修主体配置」读取颜色再计算，禁止凭空编造颜色值。

### 读取主题主体配置

```bash
node scripts/marketing/theme-colors.js              # 自动取当前启用模板（is_default=1）
node scripts/marketing/theme-colors.js --theme-id=1067   # 指定模板
node scripts/marketing/theme-colors.js --scheme=dark      # 指定配色方案
```

脚本内部调用两个接口：

1. `GET /api/skill/theme/get-shop-theme-list` → 取 `is_default=1` 的 `theme_id`（当前启用模板）
2. `POST /api/skill/theme-liquid/get-file-content`，body `{"theme_id":..,"dir_name":"config","file_name":"settings_data.json"}` → 解析 `current.color_schemes`

主体色取自 `color_schemes[default_color_scheme].settings`：

| 主题字段 | 含义 | 说明 |
|---------|------|------|
| `button` | 品牌主色（primary） | 所有按钮/渐变的基础色 |
| `button_label` | 主按钮文字色 | 主色上的文字 |
| `background` | 页面背景色 | 判断明暗，决定文字用黑/白 |
| `background_secondary` | 次级背景 | 倒计时块/进度条底等 |
| `text` / `subtext` | 主/次文字色 | 正文与次要文字 |
| `price_sale` | 促销价色 | 价格强调色 |
| `price_regular` | 常规价色 | 原价颜色 |
| `border` | 边框色 | 分隔线/边框 |

### 颜色计算规则

脚本输出 `colors`（基础色）与 `derived`（派生色）：

| 派生色 | 计算方式 | 用途 |
|-------|---------|------|
| `primaryDark` | 主色加深 15% | 渐变起始色、倒计时数字色、标签色 |
| `primaryLight` | 主色提亮 15% | 渐变结束色 |
| `primaryFade85/90` | 主色与白色 85%/90% 混合 | 倒计时背景、进度条底等浅色块 |
| `onPrimaryText` | 主色亮度 > 0.55 → 深字，否则白字 | 主色上的文字 |
| `isDarkBg` | 背景亮度 < 0.35 判断 | 暗色主题时文字/价格自动换亮色 |
| `overlay` | `rgba(0,0,0,0.6)`（暗色主题 0.75） | 弹窗遮罩层 |

### 字段映射

脚本输出 `弹窗公告` 对象，按下表直接填入请求体：

| 脚本输出字段 | diy_style 位置 | 说明 |
|------------|--------------|------|
| `global_bg_color` | `diy_style.global.bg_color` | 遮罩层背景色 |
| `button_background` | 各类型按钮背景（before/after 等区域） | 主色 |
| `button_text` | 按钮文字色 | 主色上的文字 |
| `text_color` | 文案/标题颜色 | 按背景明暗自动选黑/白 |
| `border_color` | 边框/输入框边框 | 主题边框色 |

> 不同弹窗类型的 `diy_style` 结构不同（10 种类型），取脚本输出基础色后按该类型结构组装；按钮、输入框、文案等未指定项一律用主体色派生，不得使用与主题无关的随机色。

### 示例（当前店铺默认模板输出）

```json
{
  "themeId": 1067,
  "schemeName": "default",
  "colors": { "primary": "#e1927f", "bg": "#ffffff", "text": "#222222", "subtext": "#666666", "sale": "#e84e4e", "border": "#eeeeee", "overlay": "rgba(0, 0, 0, 0.6)" },
  "derived": { "primaryDark": "#bf7c6c", "primaryLight": "#e6a292", "primaryFade90": "#fcf4f2", "onPrimaryText": "#ffffff", "isDarkBg": false },
  "popup": { "global_bg_color": "rgba(0, 0, 0, 0.6)", "button_background": "#e1927f", "button_text": "#ffffff", "text_color": "#222222", "border_color": "#eeeeee" }
}
```


## 八、注意事项

1. **`active_end` 字段**：当弹窗为长期有效时，需传 `0`（整型），而非空字符串。
2. **`manual_control` 字段**：保存时前端强制设置为 `1`，表示默认显示"订阅前"状态。
3. **`rebate_id` 字段**：所有请求均需包含此字段，非满减类型传 `0`，否则后端可能报错。满减类型（campaign_rebate）通过 [满减活动-类型](../rebate/types.md) + [满减活动-列表](../rebate/list.md) 两步获取进行中满减活动 ID（详见上文"rebate_id 字段解释"）。
4. **`coupon_info`**：优惠券信息中的 `id`、`code`、`name` 需保持一致，通过 `/coupon/manage/get-all-active-list` 接口获取优惠券列表（详见上文 2.5 节）；如无需优惠券则传空字符串。
5. **URL 匹配规则**：`specify_page.url` 中，`type=1` 表示"包含"匹配，`type=2` 表示"完全等于"匹配。
6. **停止条件**：`type=2`（关闭后停止）通常无需传 `value`；`type=3`（参与活动后停止）也无需传 `value`。
7. **购物车挽留弹窗**（`hold_cart`）默认指定页面为购物车（`page_type: ['cart']`），且触发时机默认为离开页面。
8. **顾客挽留弹窗**（`hold_customer`）默认触发时机为离开页面，停止条件默认为弹出 3 次后 + 参与活动后。
9. **类型差异**：10 种类型的 `diy_style` 具体字段值有差异（如 `subscribe_2/3` 有 `cancel_text`、`hold_customer/cart` 有 `get_code_text`、`limit_sale` 有倒计时、`campaign_rebate` 有渐变背景和 `rebate_id`），创建时务必参照"五、完整请求示例"。
10. **before/after 差异**：`limit_sale`、`holiday_discount`、`campaign_marketing`、`campaign_discount`、`campaign_rebate` 只有 `before` 没有 `after`。
11. **多语言字段**：所有 `name` + `lang_params` 结构的多语言字段，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

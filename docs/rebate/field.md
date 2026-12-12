# [满减活动-字段说明](../rebate/field.md)

本文件为满减活动插件的**公用字段参考文档**，深度说明满减活动创建、更新、列表、详细等接口中涉及的全部字段。满减活动共有 **5 种方式（类型）**，每种类型的优惠规则（`rebate_content.rules`）字段结构不同，本文件对每种类型均给出完整示例，方便直接参考构造 API 请求。

## 一、顶级参数（请求体根节点）

| 参数名 | 类型 | 必填 | 示例 | 说明 |
| :------------------ | :--------- | :--- | :----------------------------- | :--------------------------------------------------------- |
| `id` | int | 否 | `44` | 满减活动 ID。**更新/复制/结束活动时必传**，创建时无需传递 |
| `name` | string | 是 | `"满减活动"` | 满减活动名称，前台展示给顾客看的活动名字 |
| `begin_at` | string | 是 | `"2026-08-03 10:42:56"` | 活动时间-开始时间，格式：`Y-m-d H:i:s` |
| `end_at` | string | 否 | `0` | 活动时间-结束时间（格式 `Y-m-d H:i:s`）。`0` 或 `null` 代表长期有效，没有结束时间；限时活动则传结束时间 |
| `is_long_time` | int | 是 | `1` | 是否长期有效：1=长期有效，2=限时活动（需设置开始/结束时间） |
| `rebate_type` | int | 是 | `1` | 满减活动类型，通过 [满减活动-类型](../rebate/types.md) 获取：1满额减元 / 2满M件打N折 / 3第M件打N折 / 4满件减元 / 5满额打折 |
| `rebate_content` | object | 是 | 见第二章 | 优惠规则配置（核心字段），**rules 的字段名与 rebate_type 强耦合**，必须按类型匹配 |
| `product_type` | int | 是 | `3` | 指定商品类型：1全部商品，2指定专辑，3指定商品 |
| `product_value` | array | 条件必填 | `[7150, 7149]` | 与 `product_type` 联动：=2 时存商品专辑 id 数组，=3 时存商品 id 数组，=1 时为空数组 `[]` |
| `product_sort` | int | 是 | `1` | 商品排序展示：1按A-Z，2按Z-A，3价格从低到高，4价格从高到低，5按销量从高到低，6按实际销量从高到低 |
| `is_product_page_show` | int | 否 | `2` | 是否在商品详情页展示满减活动（示例值为 2，1=展示，2=不展示，具体以实际接口为准） |
| `banner_image` | string | 否 | `""` | 活动 Banner 图片 URL，推荐尺寸 1920×300px，为空字符串代表不设置横幅图 |
| `banner_image_show_type` | int | 否 | `2` | Banner 显示方式：1=铺满全屏，2=两边留白（默认 2） |
| `banner_text_color_type` | int | 否 | `1` | 落地页横幅配色类型：1=默认，2=自定义（自定义时需配置 `banner_text_color_value`） |
| `banner_text_color_value` | object | 否 | 见 3.1 | 自定义配色值，当 `banner_text_color_type=2` 时生效 |
| `popup_status` | int | 否 | `2` | 全局弹窗开关：1=开启，2=关闭（默认 2）。需开启插件"公告弹窗-满减活动"，详见第六章 |
| `global_banner_status` | int | 否 | `2` | 全局底部横幅开关：1=开启，2=关闭（默认 2） |
| `global_banner_show_type` | int | 否 | `0` | 全局横幅展示类型（返回字段，创建/更新时不接受提交） |
| `global_banner_color_type` | int | 否 | `1` | 全局横幅配色类型：1=默认，2=自定义（自定义时需配置 `global_banner_color_value`） |
| `global_banner_color_value` | object | 否 | 见 3.2 | 全局横幅自定义配色值 |
| `product_detail_color_type` | int | 否 | `1` | 商品详情页颜色类型：1默认，2自定义（自定义时需配置 `product_detail_color_value`） |
| `product_detail_color_value` | object | 否 | `[]` | 商品详情页颜色配置（示例为空数组） |
| `status` | int | 否 | `1` | 活动状态（返回字段）：1启用（示例值） |
| `campaign_status` | int | 否 | `2` | 活动进行状态（列表接口返回）：1未开始，2进行中，3已结束，与列表搜索参数 `rebate_status` 对应 |
| `shop_id` | int | 否 | `15` | 店铺 ID（返回字段） |
| `created_at` | string | 否 | `"2026-08-03 10:43:13"` | 创建时间（返回字段） |
| `updated_at` | string | 否 | `"2026-08-03 12:01:55"` | 更新时间（返回字段） |

## 二、rebate_content 优惠规则详解（重点）

`rebate_content` 是一个对象，包含 `rules`（优惠规则数组）和 `not_has_top`（上不封顶，可选，仅特定类型使用）：

```json
{
  "rules": [
    /* 至少一条，最多六条 */
  ],
  "not_has_top": 1
}
```

### 2.1 rules 数组字段映射（根据 rebate_type）

**重要**：`rules` 中的字段名与 `rebate_type` **强耦合**，提交时必须匹配，否则后端会报错。

| rebate_type | 类型名称 | 每个规则对象的字段 | 字段类型 | 字段说明与校验 |
| :------------ | :--------- | :----------------------------- | :------ | :----------------------------------------------------------- |
| 1 | 满额减元 | `buy_amount` `discount_amount` | `buy_amount` number、`discount_amount` number | `buy_amount`：购买金额门槛（必须 > `discount_amount`）；`discount_amount`：减免金额（必须 < `buy_amount`，且 > 0） |
| 2 | 满M件打N折 | `buy_count` `discount_off` | `buy_count` int、`discount_off` int | `buy_count`：购买件数门槛（正整数）；`discount_off`：折扣百分比（1~99，如 80 表示 8 折） |
| 3 | 第M件打N折 | `position` `discount_off` | `position` int、`discount_off` int | `position`：第几件（**自动生成，不可编辑**），rules[0] 就是第1件，rules[1] 就是第2件；`discount_off`：折扣百分比（1~100） |
| 4 | 满件减元 | `buy_count` `discount_amount` | `buy_count` int、`discount_amount` number | `buy_count`：购买件数门槛（正整数）；`discount_amount`：减免金额（必填，大于 0） |
| 5 | 满额打折 | `buy_amount` `discount_off` | `buy_amount` number、`discount_off` int | `buy_amount`：购买金额门槛（必填）；`discount_off`：折扣百分比（1~99） |

### 2.2 各类型完整示例

#### 2.2.1 满额减元（rebate_type=1），上不封顶

- `rules`：详细的规则
- `not_has_top`：1 代表上不封顶

```json
{
  "rules": [
    {
      "buy_amount": 10,
      "discount_amount": 2
    },
    {
      "buy_amount": 20,
      "discount_amount": 5
    }
  ],
  "not_has_top": 1
}
```

#### 2.2.2 满M件打N折（rebate_type=2）

- `rules`：详细的规则（该类型无 `not_has_top` 字段）

```json
{
  "rules": [
    {
      "buy_count": 2,
      "discount_off": 11
    },
    {
      "buy_count": 5,
      "discount_off": 33
    }
  ]
}
```

#### 2.2.3 第M件打N折（rebate_type=3）

- `rules`：详细的规则
- `not_has_top`：如果值为 1，按照下面的数据，则：**第3件起，都是 33% 折扣优惠**（价格 100 的售卖 67）

```json
{
  "rules": [
    {
      "position": 1,
      "discount_off": 11
    },
    {
      "position": 2,
      "discount_off": 22
    },
    {
      "position": 3,
      "discount_off": 33
    }
  ],
  "not_has_top": 1
}
```

#### 2.2.4 满件减元（rebate_type=4）

**示例 1：多层级**（满2件减免11，满5件减免22，满11件减免33）：

```json
{
  "rules": [
    {
      "buy_count": 2,
      "discount_amount": 11
    },
    {
      "buy_count": 5,
      "discount_amount": 22
    },
    {
      "buy_count": 11,
      "discount_amount": 33
    }
  ],
  "not_has_top": 2
}
```

**示例 2：上不封顶**（满2件减免11，上不封顶）：

- 如果勾选「上不封顶」（如满 3 件减 $5），则满 3 件减 $5、满 6 件减 $10、满 9 件减 $15，以此类推；
- 如果未勾选「上不封顶」且只配置一个层级，则满 3 件减 $5、满 6 件减 $5、满 9 件减 $5；
- 如果配置多个层级，则按照层级满减。

```json
{
  "rules": [
    {
      "buy_count": 2,
      "discount_amount": 11
    }
  ],
  "not_has_top": 1
}
```

#### 2.2.5 满额打折（rebate_type=5）

- 满 20，则 98 折；满 50，则 96 折（该类型无 `not_has_top` 字段）

```json
{
  "rules": [
    {
      "buy_amount": 20,
      "discount_off": 2
    },
    {
      "buy_amount": 50,
      "discount_off": 4
    }
  ]
}
```

### 2.3 规则限制

1. `rules` 数组长度 **1~6**，通过"添加层级"按钮增加，超出 6 则禁用。
2. 当 `rebate_type` 为 1 或 4 时，若开启 `not_has_top`，则**仅保留第一条规则**，其余自动删除。

## 三、not_has_top（上不封顶）详解

| 项目 | 说明 |
|------|------|
| 适用类型 | 仅 `rebate_type` 为 **1（满额减元）** 或 **4（满件减元）** 时显示 |
| 取值 | `1`=开启，`2`=关闭（默认） |
| 开启行为 | 开启后，若已有 >1 条规则，会弹窗确认，确认后系统**强制只保留第一条规则** |
| 优惠示例 | 开启后（满200减5）：满400减10，满600减15……；关闭后：满400仍减5（单层级）或按多层级规则执行 |
| type=3 特殊说明 | 对于 `rebate_type=3`（第M件打N折），`not_has_top` 会变为"第x件起，后面商品均享受x折"的提示，其值同样控制是否将优惠应用于后续所有商品 |

**type=3 的 not_has_top 示例**：`not_has_top=1`、`rules` 长度为 3，则：**第3件起，后面商品均减免折扣 20%**：

```json
{
  "rules": [
    {
      "position": 1,
      "discount_off": 10
    },
    {
      "position": 2,
      "discount_off": 15
    },
    {
      "position": 3,
      "discount_off": 20
    }
  ],
  "not_has_top": 1
}
```

## 四、页面视觉配置字段

这些字段控制活动页及全局横幅、弹窗等外观。

| 字段名 | 类型 | 默认值 | 说明 |
| :-------------------------- | :----- | :----- | :----------------------------------------------------------- |
| `banner_image` | string | `""` | 活动 Banner 图片 URL，推荐尺寸 1920×300px |
| `banner_image_show_type` | int | 2 | Banner 显示方式：1=铺满全屏，2=两边留白 |
| `banner_text_color_type` | int | 1 | 落地页横幅配色类型：1=默认，2=自定义 |
| `banner_text_color_value` | object | 见 4.1 | 自定义配色值，当 `banner_text_color_type=2` 时生效 |
| `global_banner_status` | int | 2 | 全局底部横幅开关：1=开启，2=关闭 |
| `global_banner_color_type` | int | 1 | 全局横幅配色类型：1=默认，2=自定义 |
| `global_banner_color_value` | object | 见 4.2 | 全局横幅自定义配色值 |
| `popup_status` | int | 2 | 全局弹窗开关：1=开启，2=关闭（需开启插件：公告弹窗-满减活动） |

### 4.1 banner_text_color_value 子字段

| 子字段 | 类型 | 默认值 | 说明 |
| :----------------------------- | :----- | :-------- | :-------------------------------------------------- |
| `timeType` | int | 2 | 倒计时单位：1=天-时-分-秒-毫秒，2=时-分-秒-毫秒 |
| `text_color` | string | `#ffffff` | 主文案颜色（如"Ends in"） |
| `countdown_background_color` | string | `#FFF3CB` | 倒计时数字背景色 |
| `countdown_text_color` | string | `#000000` | 倒计时数字文字颜色 |
| `remind_copy_background_color` | string | `#FFF8E3` | 提醒文案背景色 |
| `remind_copy_text_color` | string | `#E70649` | 提醒文案文字颜色 |
| `underpainting_color1` | string | `#FF4848` | 横幅渐变起始色 |
| `underpainting_color2` | string | `#FF0D7D` | 横幅渐变结束色 |

> 当 `banner_text_color_type=1` 时，系统使用上述默认值。

### 4.2 global_banner_color_value 子字段

| 子字段 | 类型 | 默认值 | 说明 |
| :--------------------- | :----- | :-------- | :------------- |
| `text_color` | string | `#ffffff` | 横幅文案颜色 |
| `underpainting_color1` | string | `#FE4747` | 横幅渐变起始色 |
| `underpainting_color2` | string | `#FA7F67` | 横幅渐变结束色 |

> 当 `global_banner_color_type=1` 时，使用上述默认值。

## 五、完整 JSON 示意（列表/详细返回，满额减元）

以下是 [满减活动-列表](../rebate/list.md) 返回的完整数据，可同时作为创建/更新请求体的参考：

```json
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
        "buy_amount": 333,
        "discount_amount": 33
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
```

## 六、popup_status 联动逻辑（弹窗公告）

1. 仅在**新建活动**（`editId` 为空）且系统安装了"弹窗公告"插件时显示。
2. 若开启（`popup_status=1`），在保存活动时会自动调用 `mixinsSavePopup` 方法，生成一个与活动关联的弹窗，其内容、时间、名称均从活动信息同步。
3. 弹窗的宽度会根据优惠规则数量自动适配（3、5、6 条规则时宽度为 620px，其他为 480px）。

## 七、数据提交与校验要点

1. **step1 校验**：检查活动名称、时间、规则完整性、商品选择（若指定商品/专辑则必选），并校验数值逻辑（如减免金额小于门槛）。
2. **step2 校验**：目前仅做数据收集，无额外校验，但保存时会合并 step1 和 step2 数据一并提交。
3. **提交接口**：`saveRebateInfoApi`，若为编辑则携带 `id`。

## 八、字段类型速查总表

| 字段 | 类型 | 出现位置 |
|------|------|------|
| id | int | 创建返回 / 更新 / 详细 / 列表 / 复制 / 结束活动 |
| shop_id | int | 返回字段 |
| name | string | 创建 / 更新 / 复制（new_name） |
| status | int | 返回字段（1启用） |
| begin_at | string | 创建 / 更新 / 复制（new_begin_at） |
| end_at | string | 创建 / 更新 / 复制（new_end_at） |
| is_long_time | int | 创建 / 更新 / 复制（new_is_long_time） |
| rebate_type | int | 创建 / 更新 / 列表搜索 |
| rebate_content | object | 创建 / 更新 |
| product_type | int | 创建 / 更新 |
| product_value | array | 创建 / 更新 |
| product_sort | int | 创建 / 更新 |
| is_product_page_show | int | 创建 / 更新 |
| banner_image | string | 创建 / 更新 |
| banner_image_show_type | int | 创建 / 更新 |
| banner_text_color_type | int | 创建 / 更新 |
| banner_text_color_value | object | 创建 / 更新 |
| popup_status | int | 创建 / 更新 |
| global_banner_status | int | 创建 / 更新 |
| global_banner_show_type | int | 返回字段（创建/更新时不接受提交） |
| global_banner_color_type | int | 创建 / 更新 |
| global_banner_color_value | object | 创建 / 更新 |
| product_detail_color_type | int | 创建 / 更新 |
| product_detail_color_value | object | 创建 / 更新 |
| campaign_status | int | 列表返回（1未开始，2进行中，3已结束） |
| created_at | string | 返回字段 |
| updated_at | string | 返回字段 |
| rebate_content.rules[].buy_amount | number | 满额减元/满额打折：购买金额门槛 |
| rebate_content.rules[].discount_amount | number | 满额减元/满件减元：减免金额 |
| rebate_content.rules[].buy_count | int | 满M件N折/满件减元：购买件数门槛 |
| rebate_content.rules[].discount_off | int | 满M件N折/第M件N折/满额打折：折扣百分比 |
| rebate_content.rules[].position | int | 第M件N折：第几件（自动生成，不可编辑） |

## 九、创建/更新请求体构造要点

构造创建或更新满减活动请求体时，可按以下思路进行：

1. **必填基础信息**：`name`（活动名称）、`begin_at`（开始时间）、`is_long_time`（1长期有效 / 2限时）。
2. **选择类型和规则**：`rebate_type` 从 [满减活动-类型](../rebate/types.md) 获取；`rebate_content.rules` **按第二章中对应类型的字段名和示例**填写（字段名与类型强耦合，不能混用）。
3. **指定商品范围**：`product_type` 决定范围（1全部 / 2专辑 / 3商品），`product_value` 填对应 id 数组。
4. **设置排序**：`product_sort` 决定活动商品在页面的排序方式。
5. **展示配置（可选）**：横幅图、颜色配置、弹窗状态等，不设置时传默认值即可（参考第五章完整 JSON）。
6. **更新时**：在创建参数基础上增加 `id` 字段即可。

## 配色自动生成规则（重要）

**触发场景**：创建/更新满减活动时，用户没有指定具体颜色（`banner_text_color_value` / `global_banner_color_value` / `product_detail_color_value` 未提供，或 `*_color_type=1` 使用默认）→ 必须按本规则先从「模版装修主体配置」读取颜色再计算，禁止凭空编造颜色值。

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

脚本输出 `满减活动` 对象，按下表直接填入请求体：

| 脚本输出 | rebate 请求体字段 | 说明 |
|---------|----------------|------|
| `rebate.banner_text_color_value` | `banner_text_color_value`（`banner_text_color_type=2`） | 落地页横幅：文字/倒计时/渐变 |
| `rebate.global_banner_color_value` | `global_banner_color_value`（`global_banner_color_type=2`） | 全局横幅：文字 + 渐变 |
| `rebate.product_detail_color_value` | `product_detail_color_value`（`product_detail_color_type=2`） | 商品详情页配色 |

映射细则（脚本已按此生成）：
- `text_color` = `onPrimaryText`（主文案，默认白字）
- `countdown_background_color` / `remind_copy_background_color` = 主色淡化 85~90%
- `countdown_text_color` / `remind_copy_text_color` = `primaryDark`
- `underpainting_color1` = `primaryDark`（渐变起始），`underpainting_color2` = `primaryLight`（渐变结束）

### 示例（当前店铺默认模板输出）

```json
{
  "themeId": 1067, "schemeName": "default",
  "rebate": {
    "banner_text_color_value": { "timeType": 2, "text_color": "#ffffff", "countdown_background_color": "#fcf4f2", "countdown_text_color": "#bf7c6c", "underpainting_color1": "#bf7c6c", "underpainting_color2": "#e6a292" },
    "global_banner_color_value": { "text_color": "#ffffff", "underpainting_color1": "#bf7c6c", "underpainting_color2": "#e6a292" },
    "product_detail_color_value": { "timeType": 2, "text_color": "#ffffff", "countdown_background_color": "#fcf4f2", "countdown_text_color": "#bf7c6c", "underpainting_color1": "#bf7c6c", "underpainting_color2": "#e6a292" }
  }
}
```


## 十、注意事项

1. `rebate_content.rules` 中的字段名与 `rebate_type` **强耦合**，提交时必须匹配，否则后端会报错（如满额减元用 `buy_amount`/`discount_amount`，满M件打N折用 `buy_count`/`discount_off`）。
2. `not_has_top` 仅在 `rebate_type` 为 1 或 4 时有效，且开启后会删除多余层级，操作不可逆（需二次确认）。
3. `rules` 数组长度限制 1~6 条。
4. 创建满减活动时，`rebate_type` 必须为 [满减活动-类型](../rebate/types.md) 返回的 `code` 之一。
5. `product_value` 的内容与 `product_type` 联动：product_type=2 填专辑 id 数组，product_type=3 填商品 id 数组，product_type=1 时为空数组。
6. `is_long_time=1`（长期有效）时 `end_at` 传 0 或 null；限时活动请设置 `begin_at`、`end_at`。
7. 所有颜色字段均支持 `rgba` 格式（通过取色器的透明通道），如 `rgba(255, 72, 72, 0.5)`。
8. 全局弹窗（`popup_status`）的自动创建依赖于弹窗公告插件，若插件未安装，该配置项不会显示。
9. 更新满减活动时必须携带 `id`；复制活动使用 `new_` 前缀的新参数（new_name / new_begin_at / new_end_at / new_is_long_time）。
10. 列表接口搜索参数 `rebate_status`（1未开始，2进行中，3已结束）与返回字段 `campaign_status` 对应；进行中的活动（rebate_status=2）可被弹窗公告的满减活动弹窗（campaign_rebate）通过 `rebate_id` 关联引用。
11. `isAll=1` 时列表接口返回全部满减活动，数据量大，一般不建议设置。
12. 复制活动生成的是全新活动（新 id），原活动不受影响。
13. 结束活动（end-rebate）后活动将停止，该操作对已结束的活动再次调用不生效或返回空数据（data 为空数组）。

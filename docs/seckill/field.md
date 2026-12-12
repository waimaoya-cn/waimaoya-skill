# 限时促销-字段说明

> 参考文档（无独立接口地址）。


本文件为限时促销插件的**公用字段参考文档**。与接口文档不同，本文档从"业务逻辑"角度组织字段：先讲**字段联动关系**（理解为什么这样设计），再逐层拆解字段，最后给出构造请求的完整指引。

## 一、字段联动关系（先看这张图）

限时促销的字段不是孤立的，存在 4 组强联动：

```
① seckill_type（促销类型） ←→ discount_value（折扣值语义）
   类型 1=固定折扣 → discount_value 是百分比（10=打9折）
   类型 2=固定减价 → discount_value 是减价金额（10=减$10）
类型 3=固定价格 → discount_value 是最终促销价（如 62）

② product_type（适用范围） ←→ product_value（范围值）
   类型 2=商品专辑 → product_value 填专辑id数组
   类型 3=指定商品 → product_value 传空

③ product_type ←→ product_variants（促销明细）
   无论哪种类型，最终都要落到 product_variants（逐变体设价）

④ stock_type（库存类型） ←→ stock_qty_count（自定义库存）
   1=同商品库存 → stock_qty_count 无效
   2=自定义库存 → stock_qty_count 必填
```

**核心理解**：活动的"骨架"（名称/时间/类型/范围）由顶层字段定义，活动的"血肉"（每个变体卖多少钱、卖多少）由 `product_variants` 数组定义。二者缺一不可。

## 二、顶级参数（请求体根节点）

| 参数名称 | 是否必须 | 类型 | 描述 |
| :----------------- | :------- | :----- | :----------------------------------------------------------- |
| `id` | 选填 | int | 活动 ID，**更新时必填**，创建时不填 |
| `name` | 必须 | string | 活动名称，最大长度 25 字符 |
| `begin_at` | 必须 | string | 活动开始时间，格式 `YYYY-MM-DD HH:mm:ss`，**编辑时不可修改** |
| `end_at` | 必须 | string | 结束时间，格式 `YYYY-MM-DD HH:mm:ss`；长期有效（is_long_time=1）时传空字符串 `""` 或 `0` |
| `is_long_time` | 必须 | int | 是否长期有效：`1`=长期有效（永不结束，不展示倒计时），`2`=非长期有效（需设置结束时间） |
| `seckill_type` | 必须 | int | 促销类型：`1`=固定折扣，`2`=固定减价，`3`=固定价格，**编辑时不可切换** |
| `product_type` | 必须 | int | 适用范围：`2`=商品专辑，`3`=指定商品（**注意：没有 `1`**） |
| `product_value` | 必须 | array | `product_type=2` 时存储商品专辑 id 数组（如 `[403]`）；`product_type=3` 时传空数组 `[]` |
| `product_variants` | 必须 | array | 商品促销信息数组，详见第三章 |
| `product_sort` | 必须 | int | 商品排序方式：1A-Z，2Z-A，3价格从低到高，4价格从高到低，5销量从高到低，6实际销量从高到低 |

## 三、product_variants 商品促销信息数组

**这个数组是限时促销的核心**：每个元素对应"一个商品的某个变体"，独立设置促销参数。

| 参数名称 | 是否必须 | 类型 | 描述 |
| :------------------- | :------- | :--------- | :----------------------------------------------------------- |
| `product_id` | 必须 | int | 商品 ID |
| `variant_id` | 必须 | int | 变体 ID（SKU ID） |
| `discount_value` | 必须 | int | 折扣值，**语义由 seckill_type 决定**（见联动关系①）：1=折扣百分比，2=减价金额，3=促销价格。传小数会被后端取整，请传整数 |
| `default_sale_count` | 必须 | int | 默认销量（用于进度条计算），传 `0` 表示使用系统默认值 |
| `stock_type` | 必须 | int | 库存类型：1=同商品库存，2=自定义库存（联动关系④） |
| `stock_qty_count` | 必须 | int | 自定义库存数量，仅 `stock_type=2` 时有效，`stock_type=1` 时传 `0` |

> **说明**：**没有 `promotional_price` 字段**。促销价（special_price）由后端根据 `discount_value` 和商品的划线价（compare_at_price）自动计算，无需提交。

**一个多规格商品会展开为多个数组元素**（每个变体一个），单规格商品只有一个元素：

```json
"product_variants": [
  {
    "product_id": 7103,
    "variant_id": 49053,
    "discount_value": 10,
    "default_sale_count": 0,
    "stock_type": 1,
    "stock_qty_count": 0
  },
  {
    "product_id": 7103,
    "variant_id": 49054,
    "discount_value": 10,
    "default_sale_count": 0,
    "stock_type": 1,
    "stock_qty_count": 0
  }
]
```

## 四、页面装修字段（Step2）

页面装修分为**落地页（活动页）**和**商品详情页**两套独立配置，各自包含：Banner、促销文案、进度条，互不影响。

### 4.1 落地页配置

| 参数名称 | 是否必须 | 类型 | 描述 |
| :----------------------- | :------- | :----- | :------------------------------------------ |
| `banner_image` | 必须 | string | Banner 图片路径，推荐尺寸 1920 × 300 px |
| `banner_image_show_type` | 必须 | int | Banner 显示方式：`1`=两边留白（居中），`2`=铺满全屏 |
| `banner_text_status` | 必须 | int | 文字横幅开关：`1`=开启，`2`=关闭 |
| `banner_text_title` | 必须 | array | 促销文案（如 "FLASH SALE"，最大 16 字符），多语言，格式见 4.4 |
| `banner_text_color_type` | 必须 | int | 横幅配色类型：`1`=默认，`2`=自定义 |
| `banner_text_color_value` | 必须 | array | 自定义配色值（color_type=2 时生效），格式见 4.5 |
| `sale_bar_status` | 必须 | int | 销售进度条开关：`1`=开启，`2`=关闭 |
| `sale_bar_show_type` | 必须 | int | 进度条展示方式：`1`=百分比（"76% Sold"），`2`=数字（"76 Sold"） |
| `sale_bar_color_value` | 必须 | array | 进度条配色，格式见 4.6 |

### 4.2 商品详情页配置（独立于落地页）

| 参数名称 | 是否必须 | 类型 | 描述 |
| :------------------------------------ | :------- | :----- | :----------------------------------- |
| `product_detail_color_type` | 必须 | int | 横幅配色类型：`1`=默认，`2`=自定义 |
| `product_detail_color_value` | 必须 | array | 横幅配色，格式同 4.5 |
| `product_detail_title` | 必须 | array | 促销文案，多语言，格式同 4.4 |
| `product_detail_sale_bar_status` | 必须 | int | 进度条开关：`1`=开启，`2`=关闭 |
| `product_detail_sale_bar_show_type` | 必须 | int | 展示方式：`1`=百分比，`2`=数字 |
| `product_detail_sale_bar_color_value` | 必须 | array | 进度条配色，格式见 4.7 |

### 4.3 两套进度条配色的差异（容易踩坑）

| 对象 | 包含字段 | 用途 |
|------|------|------|
| `sale_bar_color_value`（落地页） | 背景色 + 渐变色 ×2 + 文字色 + 左上角标签色 ×3 | 完整展示（含 "x% OFF" 角标） |
| `product_detail_sale_bar_color_value`（详情页） | 仅 背景色 + 渐变色 ×2 | 精简展示（无文字色和标签色） |

### 4.4 多语言字段格式

```json
{
  "name": "FLASH SALE",
  "lang_params": {
    "en": "FLASH SALE",
    "zh": "限时秒杀"
  }
}
```

| 参数名称 | 类型 | 描述 |
| :------------ | :----- | :------------------------------------- |
| `name` | string | 当前语言下的文本内容 |
| `lang_params` | object | 多语言映射，键为语言代码，值为对应翻译 |

### 4.5 banner_text_color_value / product_detail_color_value

| 参数名称 | 类型 | 描述 |
| :--------------------------- | :----- | :---------------------------------------- |
| `timeType` | int | 倒计时单位：`1`=时-分-秒，`2`=天-时-分-秒 |
| `text_color` | string | 文案颜色（如 `#ffffff`） |
| `countdown_background_color` | string | 倒计时背景颜色 |
| `countdown_text_color` | string | 倒计时数字颜色 |
| `underpainting_color1` | string | 渐变底色1（起始色） |
| `underpainting_color2` | string | 渐变底色2（结束色） |

### 4.6 sale_bar_color_value（落地页进度条）

| 参数名称 | 类型 | 描述 |
| :------------------------- | :----- | :----------------------------- |
| `color_type` | int | 配色类型：`1`=默认，`2`=自定义 |
| `sale_bar_background` | string | 进度条背景颜色 |
| `sale_bar_color_1` | string | 进度条渐变色1（起始色） |
| `sale_bar_color_2` | string | 进度条渐变色2（结束色） |
| `sale_bar_text_color` | string | 进度条文字颜色 |
| `left_top_tag_background1` | string | 左上角标签渐变色1（起始色） |
| `left_top_tag_background2` | string | 左上角标签渐变色2（结束色） |
| `left_top_tag_color` | string | 左上角标签文字颜色 |

### 4.7 product_detail_sale_bar_color_value（详情页进度条）

| 参数名称 | 类型 | 描述 |
| :-------------------- | :----- | :----------------------------- |
| `color_type` | int | 配色类型：`1`=默认，`2`=自定义 |
| `sale_bar_background` | string | 进度条背景颜色 |
| `sale_bar_color_1` | string | 进度条渐变色1（起始色） |
| `sale_bar_color_2` | string | 进度条渐变色2（结束色） |

## 五、配色默认值参考表

`*_color_type = 1`（默认配色）时后端使用的默认颜色值，可直接作为请求体默认值：

| 配色对象 | 字段 | 默认值 |
| :------------------------------------ | :--------------------------- | :-------- |
| `banner_text_color_value` | `text_color` | `#ffffff` |
| | `countdown_background_color` | `#ffffff` |
| | `countdown_text_color` | `#FF5151` |
| | `underpainting_color1` | `#FA4F6C` |
| | `underpainting_color2` | `#F89A56` |
| `sale_bar_color_value` | `sale_bar_background` | `#F5F5F5` |
| | `sale_bar_color_1` | `#F89A56` |
| | `sale_bar_color_2` | `#FA4F6C` |
| | `sale_bar_text_color` | `#212B36` |
| | `left_top_tag_background1` | `#FA4F6C` |
| | `left_top_tag_background2` | `#F67057` |
| | `left_top_tag_color` | `#ffffff` |
| `product_detail_color_value` | `text_color` | `#ffffff` |
| | `underpainting_color1` | `#FA4F6C` |
| | `underpainting_color2` | `#F89A56` |
| | `countdown_background_color` | `#ffffff` |
| | `countdown_text_color` | `#FF5151` |
| `product_detail_sale_bar_color_value` | `sale_bar_background` | `#F5F5F5` |
| | `sale_bar_color_1` | `#F89A56` |
| | `sale_bar_color_2` | `#FA4F6C` |

## 六、构造请求的 5 步法

1. **定骨架**：name、begin_at/end_at、is_long_time、seckill_type、product_type、product_value、product_sort。
2. **取商品数据**：按 product_type 走对应流程（专辑：查冲突 → 得商品 ids → 得商品数据；指定商品：查冲突 → 汇总 ids → 得商品数据），剔除无划线价商品。
3. **填促销明细**：为每个变体构造 product_variants 元素（product_id、variant_id、discount_value、default_sale_count、stock_type、stock_qty_count）。促销价无需提交，由后端根据 discount_value 和划线价自动计算。
4. **配页面装修**：落地页 + 详情页两套（banner、文案多语言、进度条、配色，可先用默认配色值）。
5. **提交**：携带 id 为更新；更新前先查 [详细](./info.md) 获取完整数据再修改。

## 配色自动生成规则（重要）

**触发场景**：创建/更新限时促销时，用户没有指定具体颜色（`banner_text_color_value` / `sale_bar_color_value` / `product_detail_color_value` / `product_detail_sale_bar_color_value` 未提供，或 `*_color_type=1` 使用默认）→ 必须按本规则先从「模版装修主体配置」读取颜色再计算，禁止凭空编造颜色值。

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

脚本输出 `限时促销` 对象，按下表直接填入请求体：

| 脚本输出 | seckill 请求体字段 | 说明 |
|---------|------------------|------|
| `seckill.banner_text_color_value` | `banner_text_color_value`（`banner_text_color_type=2`） | 落地页横幅 |
| `seckill.sale_bar_color_value` | `sale_bar_color_value` | 落地页进度条（含左上角标签） |
| `seckill.product_detail_color_value` | `product_detail_color_value`（`product_detail_color_type=2`） | 详情页横幅 |
| `seckill.product_detail_sale_bar_color_value` | `product_detail_sale_bar_color_value` | 详情页进度条（精简） |

映射细则（脚本已按此生成）：
- 横幅：`text_color` = `onPrimaryText`；`countdown_background_color` = 主色淡化 90%；`countdown_text_color` = `primaryDark`；渐变 = `primaryDark` → `primaryLight`
- 进度条：`sale_bar_background` = 主色淡化 90%；渐变 = `primaryDark` → `primaryLight`；`sale_bar_text_color` = 按背景明暗选黑/白；左上角标签渐变 = 主色加深/提亮，标签文字 = `onPrimaryText`

### 示例（当前店铺默认模板输出）

```json
{
  "themeId": 1067, "schemeName": "default",
  "seckill": {
    "banner_text_color_value": { "timeType": 2, "text_color": "#ffffff", "countdown_background_color": "#fcf4f2", "countdown_text_color": "#bf7c6c", "underpainting_color1": "#bf7c6c", "underpainting_color2": "#e6a292" },
    "sale_bar_color_value": { "color_type": 2, "sale_bar_background": "#fcf4f2", "sale_bar_color_1": "#bf7c6c", "sale_bar_color_2": "#e6a292", "sale_bar_text_color": "#222222", "left_top_tag_background1": "#bf7c6c", "left_top_tag_background2": "#e6a292", "left_top_tag_color": "#ffffff" },
    "product_detail_color_value": { "timeType": 2, "text_color": "#ffffff", "countdown_background_color": "#fcf4f2", "countdown_text_color": "#bf7c6c", "underpainting_color1": "#bf7c6c", "underpainting_color2": "#e6a292" },
    "product_detail_sale_bar_color_value": { "color_type": 2, "sale_bar_background": "#fcf4f2", "sale_bar_color_1": "#bf7c6c", "sale_bar_color_2": "#e6a292" }
  }
}
```


## 七、注意事项

1. `product_type` **没有 1（全部商品）**：每个商品需单独设置秒杀价格，只支持 2（专辑）、3（指定商品）。
2. **无划线价商品不能参加**：商品 compare_at_price 为空时无法做促销，需丢弃。
3. **活动冲突**：一个商品/专辑同时只能参与一个时间不重叠的限时促销，通过 [已勾选商品](./get-selected-product-ids.md) / [已勾选商品专辑](./get-selected-collection-ids.md) 查询。
4. **表格上限**：商品表格最多 200 个商品，超出不显示。
5. **时间与缓存**：活动由脚本（5 分钟）驱动开始/结束，状态切换时刷新系统 + CF 缓存；开始/结束时间建议避开流量高峰。
6. **多语言**：文案字段语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
7. **编辑限制**：`begin_at`、`seckill_type` 编辑时不可修改。


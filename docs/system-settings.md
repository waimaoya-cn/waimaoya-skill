# 系统配置 (Settings)

> 子文档目录：`docs/system-settings/`。
> 每个配置项对应一对 API（get 获取 + set 全量保存）。

> ⚠️ **全量保存**：即使只改一个字段，也必须先 get 获取全部数据 → 修改 → set 传回完整 JSON。

## 按功能场景查找

### 博客显示（[blog-article-settings.md](./system-settings/blog-article-settings.md)）
`POST /api/skill/blog-article/get` \| `POST /api/skill/blog-article/set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 是否显示作者 | `show_author` | `1` 显示 / `2` 隐藏 |
| 是否显示日期 | `show_date` | `1` 显示 / `2` 隐藏 |

### 商品配置（[获取](./system-settings/product_get.md) / [保存](./system-settings/product_set.md)）
`GET /api/skill/product/get-product` | `POST /api/skill/product/set-product`

| 场景 | 字段 | 值 |
|------|------|-----|
| 售罄商品显示价格 | `out_stock_show_price` | `1` 显示 / `2` 不显示 |
| 不存在商品跳转 | `no_handle_redirect_home` | `1` 跳首页 / `2` Not Found |
| 下架商品可访问 | `product_out_visit_status` | `1` 可访问(Sold Out) / `2` 判定不存在 |
| 橱窗图位置 | `description_show_image_type` | `1` 不显示 / `2` 顶部 / `3` 底部 |
| 拼图位置 | `description_show_merge_image_type` | `1` 不显示 / `2` 顶部 / `3` 底部 |
| 删商品时删图片 | `delete_also_remove_image` | `1` 删除 / `2` 不删除 |
| 后台显示商品ID | `is_show_product_id` | `1` 显示 / `2` 隐藏 |
| 详情页推荐方式 | `also_like_is_random` | `1` 随机 / `2` top |

### 评论配置（[获取](./system-settings/review_get.md) / [保存](./system-settings/review_set.md)）
`GET /api/skill/product-review/get` | `POST /api/skill/product-review/set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 评论开关 | `status` | `1` 开启 / `2` 关闭 |
| 自动发布 | `auto_publish` | `1` 开启 / `2` 关闭 |
| 自动发布星级门槛 | `more_than_x_auto_publish` | 数字（如 `4`） |
| 评论门槛 | `review_condition` | `1` 下单后可评 / `2` 无门槛 |
| Verified Purchase | `verified_purchase` | `1` 强制 / `2` 默认 |
| 说明文案 | `front_note` | 文本 |
| 说明文案链接 | `front_note_url` | URL |
| 百分比展示 | `show_as_percent` | `1` 开启 / `2` 关闭 |
| 百分比阈值 | `less_than_x_show_percent` | 数字（如 `100`） |
| 每页评论数 | `front_num_per_page` | 数字 |
| 详情页星标 | `product_show_type` | `1` 显示 / `2` 不展示 |
| 列表页星标 | `collection_show_type` | `1` 显示 / `2` 不展示 |

### 系统基本设置（[获取](./system-settings/basic_get.md) / [保存](./system-settings/basic_set.md)）
`GET /api/skill/system-setting/basic-get` | `POST /api/skill/system-setting/basic-set`

基础货币独立管理 → [基础货币设置工作流](./system-settings/workflow-currency.md)

| 场景 | 字段 | 值 |
|------|------|-----|
| 网站状态 | `site_status` | `1` 开启 / `2` 关闭 |
| 网站名称 | `site_name` | 文本 |
| **网站 Logo** | `site_logo` | 图片路径 |
| 网站 ICO | `site_ico` | 图片路径 |
| 网站邮箱 | `site_email` | 邮箱地址 |
| 网站语言 | `language` | 必须从 [店铺语言列表](./shop-info/languages.md) 的 `code` 取值 |
| 时区 | `timezone` | 必须从 [时区列表](./shop-info/timezone_list.md) 的 `key` 取值 |
| 游客查订单 | `order_guest_query` | `1` 开启 / `2` 关闭 |
| 订单号前缀 | `order_number_prefix` | 文本 |
| 订单号后缀 | `order_number_suffix` | 文本 |
| URL Handle 模式 | `handle_type` | `1` 严格 / `2` 宽松(支持中文) |

### 系统高级设置（[获取](./system-settings/advance_get.md) / [保存](./system-settings/advance_set.md)）
`GET /api/skill/system-setting/advance-get` | `POST /api/skill/system-setting/advance-set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 搜索模式 | `product_search_type` | `1` 模糊搜索 / `2` 全文搜索 |
| 搜索匹配方式 | `product_search_like_type` | `1` 全部匹配 / `2` 包含匹配 |
| 文件下载方式 | `download_file_type` | `1` 直接下载 / `2` email附件 |
| 防盗链绕过 | `referrerpolicy` | `1` 开启(1688图片) / `2` 关闭 |
| Liquid 调试 | `liquid_debug` | `1` 开启(仅开发) / `2` 关闭 |

### 域名配置（[domain.md](./system-settings/domain.md)）

> 域名配置需在商家端后台操作，Skill 不提供 API。WaiMaoYa 通过 Cloudflare 实现域名变更，使用前请确保服务端后台已按 Cloudflare 文档完成配置。

| 场景 | 操作 |
|------|------|
| 更换/添加域名 | 引导用户打开 `{配置URL}/setting/domain` 进入商家端后台自行处理 |

### 验证码设置（[获取](./system-settings/captcha_get.md) / [保存](./system-settings/captcha_set.md)）
`GET /api/skill/system-setting/captcha-get` \| `POST /api/skill/system-setting/captcha-set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 后台登录 | `manager_login` | `1` 开启 / `2` 关闭 |
| 前台注册 | `front_register_account` | `1` 开启 / `2` 关闭 |
| Contacts 页 | `front_contacts` | `1` 开启 / `2` 关闭 |
| 商品评论 | `product_review` | `1` 开启 / `2` 关闭 |
| B2B 询盘 | `b2b_inquire` | `1` 开启 / `2` 关闭 |
| B2B 询盘表 | `b2b_inquire_sheet` | `1` 开启 / `2` 关闭 |
| B2C 询盘 | `b2c_inquire` | `1` 开启 / `2` 关闭 |
| 验证码长度 | `length` | `4` / `5` / `6` |
| 验证码类型 | `str_type` | `1` 仅数字 / `2` 仅字母 / `3` 数字和字母 |
| 过期时间 | `expire` | 秒，如 `480`（8分钟） |

### 交易设置（[获取](./system-settings/checkout_get.md) / [保存](./system-settings/checkout_set.md)）
`GET /api/skill/system-setting/order-get` \| `POST /api/skill/system-setting/order-set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 登录要求 | `login_account` | `1` 会员与非会员 / `2` 仅会员 |
| 库存扣减时机 | `deduct_stock` | `1` 发起结账时 / `2` 成功下单时 |
| 结账页形式 | `checkout_page_type` | `1` 快速 / `2` 标准（仅 Vue 模版） |
| 优惠码位置 | `coupon_show_type` | `1` 正常 / `2` 仅支付页 / `3` 支付页不显示 / `4` 都不显示 |
| 联系方式类型 | `contact_type` | `1` 仅邮箱 / `2` 仅手机 / `3` 手机或邮箱 / `4` 邮箱必填手机选填 / `5` 均必填 / `6` 邮箱选填手机必填 |
| 姓名类型 | `name_type` | `1` 一起填 / `2` 分开填 |
| 公司字段 | `address_company` | `1` 必填 / `2` 选填 / `3` 隐藏 |
| 第二行地址 | `address_street_2` | `1` 必填 / `2` 选填 / `3` 隐藏 |
| 邮编 | `address_zip` | `1` 必填 / `2` 选填 / `3` 隐藏 |
| 待付款自动取消 | `pending_order_cancel_datetime` | 秒，`0`=不限 |
| 允许顾客取消 | `customer_can_cancel_order` | `1` 允许 / `2` 不允许 |

### 国家设置（[获取](./system-settings/country_get.md) / [保存](./system-settings/country_set.md)）
`GET /api/skill/system-setting/country-get` \| `POST /api/skill/system-setting/country-set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 展示模式 | `status` | `1` 所有国家 / `2` 选中国家 |
| 选中国家 | `countrys` | ISO 代码数组，从 [国家列表 API](./shop-info/country_list.md) 取 `code` |
| 排序优先 | `sorts` | ISO 代码数组，匹配的国家排顶部 |

### 缓存设置（[获取](./system-settings/cache_get.md) / [保存](./system-settings/cache_set.md)）
`GET /api/skill/system-setting/cache-get` \| `POST /api/skill/system-setting/cache-set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 刷新模式 | `cache_mode` | `1` 自刷新 / `2` 手动刷新 |
| 整页缓存 | `page_full_cache` | `1` 开启 / `2` 关闭 |
| 整页缓存时长 | `page_full_cache_time` | 秒，如 `604800`（7天） |
| 局部缓存 | `page_sections_cache` | `1` 开启 / `2` 关闭 |
| 局部缓存时长 | `page_sections_cache_time` | 秒 |
| 搜索缓存时长 | `search_cache_time` | 秒 |
| 优惠券缓存时长 | `coupon_product_cache_time` | 秒 |
| 评论缓存时长 | `short_review_cache_time` | 秒 |

### 任务设置（[获取](./system-settings/task_get.md) / [保存](./system-settings/task_set.md)）
`GET /api/skill/system-setting/task-get` \| `POST /api/skill/system-setting/task-set`

| 场景 | 字段 | 值 |
|------|------|-----|
| 缓存刷新方式 | `reflush_cache_type` | `1` 自刷新（不推荐）/ `2` 完成后自动刷新（推荐）/ `3` 手动刷新 |

## 操作流程

```bash
# Step 1: 获取当前全部配置
node scripts/proxy/api-call.js GET /api/skill/<path>

# Step 2: 修改需要的字段

# Step 3: 传回完整 JSON（全部字段）
node scripts/proxy/api-call.js POST /api/skill/<path> '<完整json>'
```

# 网站基本数据初始化工作流

提交网站的多个数据，一次性初始化设置网站数据。

---

## 二段式提交流程

本工作流采用**二段式提交**：用户先提交数据 → Agent 整理展示给用户确认 → 用户确认后执行。

### Phase 1：用户提交数据

用户根据下方的[数据清单](#-用户可设置数据清单)提交想要设置的模块。

**Agent 处理流程：**

```
1. 用户提交原始数据
2. Agent 解析数据，按模块分类整理
3. 生成确认展示模版（见下方格式）
   ├─ 已填字段 → 填入示例值位置
   ├─ 未填字段 → 留空（不填写）
   └─ 缺失必填 → 标记提醒
4. 展示给用户，并提示哪些必填项缺失
5. 用户可复制模版补充信息后重新提交
```

### Phase 1 确认展示格式

将用户提交的数据填入以下模版，已提交的显示值，未提交的留空：

```
==================== 一、网站基本信息 ====================
网站名称：(用户填写的值 或 留空)              ← 【必填/选填】
网站Logo：(用户填写的值 或 留空)              ← 【必填/选填】
网站邮箱：(用户填写的值 或 留空)              ← 【必填/选填】
...

⚠️ 缺失必填提示：
- 网站名称：必填，请补充
- 网站邮箱：必填，请补充
```

### Phase 2：用户确认

1. 用户确认信息无误后回复「确认」
2. Agent **逐模块执行**：每部分先校验 → 执行 → 验证 → 反馈结果
3. 所有模块执行完毕后，汇总反馈

---

## 🚨 铁律（Agent 执行规则）

### 铁律 D.1 — 展示数据清单时，必须附加批量提交模版（按店铺类型过滤）

用户问「可以设置哪些数据」「我需要设置什么」时：

```
├─ Agent 读取下方「📋 用户可设置数据清单」展示给用户
│
└─ 输出清单后，必须附加下方「批量提交模版」
   ⚠️ B2C 店铺 → 去掉「五、B2B配置」整段（铁律 D.5）
   ⚠️ 其余部分不可截断、不可省略
   ⚠️ 必须放在 ``` 代码块中，保留空白格式
```

### 铁律 D.2 — 展示批量提交模版的规则

当用户表示想设置数据，或询问可以设置什么时：

1. **必须从下方「批量提交模版」段落提取完整文本**，放在代码块中展示
2. **不可省略任何一行**：包括空行分隔线、说明注释（`← 【必填】` 等）
3. **用户已提供的值**填入对应行的冒号后，未提供的**保持空白**
4. 展示完毕后，提示用户：
   > 📝 可复制上方模版到本地编辑器填写，填好后发回

### 铁律 D.3 — 二段式执行流程

```
Phase 1：用户提交数据
  ├─ Agent 按模块解析用户数据
  ├─ 将已提交的值填入批量提交模版对应位置
  ├─ 未提交的留空
  ├─ 检查必填项缺失，标记「⚠️ 缺失必填」
  └─ 展示给用户确认

用户补充或重新提交 → 再次展示确认

Phase 2：用户回复「确认」后
  ├─ 逐模块执行：校验 → get → 覆盖 → 补全 → 保存 → get 验证
  └─ 全部执行完毕，汇总反馈
```

### 铁律 D.4 — 图片上传禁止 base64 经过对话传递

> ⚠️ 本地图片上传时，base64 字符串长（数千字符），经过对话上下文传递会被截断，导致上传残缺图片。

**必须使用 Node.js 一步法**，直接读文件 → 写 JSON → 上传，全程不经过对话：

```bash
# 一步生成 JSON（base64 直接写入文件）
node -e "const fs=require('fs');const b=fs.readFileSync('本地路径').toString('base64');fs.writeFileSync('temp/_logo_upload.json',JSON.stringify({image_base64encode:b,image_name:'logo.png',group_type:'common'}));console.log('OK')"

# 上传
node scripts/proxy/api-call.js POST /api/skill/base-image/upload --data temp/_logo_upload.json
```

**禁止做法**：
- ❌ PowerShell `Set-Clipboard` → 复制粘贴 base64
- ❌ 任何将 base64 写入对话消息再复制的流程

### 铁律 D.5 — 模板按店铺类型过滤

展示批量提交模板时，**必须先判断当前店铺类型**，然后按类型过滤：

```
先调 basic-get 或 base/init 确定 shop_type
  │
  ├─ shop_type = 10（B2C）→ 展示时**去掉**「五、B2B配置」整段
  └─ shop_type = 20（B2B）→ 保留全部 7 个模块
```

**Agent 自检**：展示模板前，确认没有向 B2C 店铺展示 B2B 配置部分。

### 铁律 D.6 — SEO 中禁止追加网站名称

生成或提交 SEO 三要素（title/description/keywords）时，**禁止**将 `site_name` 拼接到末尾：

- ❌ 错误：`Women Dresses | WaiMaoYa网站名称` → 中英文混搭，与店铺默认语言冲突
- ❌ 错误：`Drones & Quadricoptères | WaiMaoYa网站名称` → 同上
- ✅ 正确：`Women Dresses & Skirts | Fashion Online Store` → 仅包含业务关键词

**原因**：`site_name` 可能与 SEO 语言不一致（中文名称 + 英文 SEO），且搜索引擎会根据站点域名和结构化数据自动关联品牌。SEO 三要素只需描述业务内容，不需要强行加入网站名称。

## 前置流程：判断店铺类型

在开始任何操作前，先确定当前店铺是 B2C 还是 B2B。

```bash
node scripts/base/preflight-check.js
```

输出中的 `shop_type`：
- **10** = B2C
- **20** = B2B

或直接调用 API：

```bash
node scripts/proxy/api-call.js POST /api/skill/base/init
```

从响应 `data.shop_type` 获取。后续所有 B2B 专属流程（第五部分）仅在 `shop_type = 20` 时执行。

---

## 📋 用户可设置数据清单

> 以下为全部可设置的数据项。**提交时只需填写您想设置的模块**，不填的模块自动跳过。

### 一、网站基本信息（基础）

| 字段 | 含义 | 必填 | 示例值 | 补充说明 |
|------|------|:----:|--------|----------|
| `site_name` | 网站名称 | ✅ **必填** | `"My Store"` | |
| `site_logo` | 网站 Logo | ✅ **必填** | `"./path/to/logo.png"` 或 `"/common/xxx.webp"` | 支持本地路径（自动上传）或服务器路径 |
| `site_ico` | 网站 ICO 图标 | ❌ 选填 | `""` 或 `"/common/xxx.ico"` | 不填则留空 |
| `site_email` | 网站邮箱 | ✅ **必填** | `"customer@example.com"` | |
| `language` | 网站默认语言 | ❌ 选填 | `"en"` | 不填则保持当前设置。值必须从店铺语言列表中取 |
| `timezone` | 网站时区 | ❌ 选填 | `"Asia/Shanghai"` | 不填则保持当前设置。值必须从系统时区列表中取 |
| `currency` | 网站默认货币 | ❌ 选填 | `"EUR"` | 不填则保持当前。设置见 [基础货币工作流](./system-settings/workflow-currency.md) |

---

### 二、消息通知（邮件配置）

> 不提交任何字段则整部分跳过。

| 字段 | 含义 | 必填 | 示例值 | 补充说明 |
|------|------|:----:|--------|----------|
| `store_name` | 店铺名称 | ❌ 选填 | `"My Store"` | **为空时自动使用**网站基本信息的 `site_name` |
| `store_logo` | 店铺 Logo | ❌ 选填 | `"/common/xxx.webp"` | **为空时自动使用**网站基本信息的 `site_logo` |
| `store_logo_width` | Logo 宽度(px) | ❌ 选填 | `"100"` | **为空时默认** `"100"` |
| `email_address` | 回复邮箱地址 | ❌ 选填 | `"customer@example.com"` | **为空时自动使用**网站基本信息的 `site_email` |
| `email_from` | 发件人显示名称 | ❌ 选填 | `"My Store"` | |
| `phone` | 联系电话号码 | ❌ 选填 | `"1234567890"` | |
| `merchant_receive_order_email` | 商家收单通知邮箱 | ❌ 选填 | `"customer@example.com"` | 顾客支付完成时给商家发通知；不填则不发送 |
| `smtp_host` | SMTP 服务器地址 | 🔶 **独立模式必填** | `"smtpdm.aliyun.com"` | 见下方配置模式说明 |
| `smtp_from` | SMTP 发件人参数 | ❌ 选填 | `"customer@example.com"` | 大多与 `smtp_account` 相同 |
| `smtp_account` | SMTP 账号 | 🔶 **独立模式必填** | `"customer@example.com"` | |
| `smtp_password` | SMTP 密码 | 🔶 **独立模式必填** | `"your_real_password"` | 需真实密码（非脱敏值） |
| `smtp_port` | SMTP 端口 | 🔶 **独立模式必填** | `"80"` | |
| `smtp_encryption_type` | SMTP 加密方式 | ❌ 选填 | `"tls"` | 可选：`tls` / `ssl` / `starttls` |

**配置模式判断：** 提交了 `smtp_host`/`smtp_account`/`smtp_password` 任一 → 自动为独立模式，以上 SMTP 字段均变为必填。否则为托管模式，无需 SMTP 信息。

---

### 三、多语言插件

> 不提交则整部分跳过。

| 字段 | 含义 | 必填 | 示例值 | 补充说明 |
|------|------|:----:|--------|----------|
| 添加的语种 | 要添加的语言代码 | ❌ 选填 | `"de,fr,ja"` | 逗号分隔的语言简码。已存在的不会重复添加 |
| 删除的语种 | 要删除的语言代码 | ❌ 选填 | `"cn"` | 逗号分隔。不存在的不会报错、自动跳过 |

---

### 四、多货币

> 不提交则整部分跳过。

| 字段 | 含义 | 必填 | 示例值 | 补充说明 |
|------|------|:----:|--------|----------|
| 添加的货币 | 要添加的货币代码 | ❌ 选填 | `"USD,GBP,CAD"` | 逗号分隔。已存在的不会重复添加 |
| 删除的货币 | 要删除的货币代码 | ❌ 选填 | `"CNY"` | 逗号分隔。不存在的不会报错、自动跳过 |

---

### 五、B2B 店铺配置

> ⚠️ 仅 B2B 店铺可设置。非 B2B 店铺自动忽略。

| 字段 | 含义 | 必填 | 示例值 | 补充说明 |
|------|------|:----:|--------|----------|
| `show_price` | 商品价格展示 | ❌ 选填 | `2` | `1`=展示，`2`=不展示 |
| `inquire_phone_status` | 询盘电话字段 | ❌ 选填 | `2` | `1`=必填，`2`=选填，`3`=隐藏 |

---

### 六、网站首页 SEO

> 以下两种方式**任选一种**，都不选则跳过。

**方式一：直接提交 SEO 三要素**

| 字段 | 含义 | 必填 | 示例值 | 补充说明 |
|------|------|:----:|--------|----------|
| `seo_title` | 首页标题 | ✅ **必填** | `"优质产品在线选购 | 时尚潮流"` | 用于 `<title>` 标签，建议 ≤160 字符 |
| `seo_description` | 首页描述 | ✅ **必填** | `"Discover premium products..."` | 用于 `<meta name="description">`，建议 ≤500 字符 |
| `seo_keywords` | 首页关键词 | ✅ **必填** | `"product,online shop"` | 英文逗号 `,` 分隔 |

**方式二：告诉我是做什么的，我来生成 SEO**

```
示例：我卖的是无人机和遥控模型，帮我生成首页 SEO。
```

---

### 七、Google SEO 结构化数据（自动执行）

> **无需提交**。系统自动将 Logo 徽标、站内搜索框、商品信息全部设为开启。

---

## 批量提交模版

以下为一次性提交的文本模版，**可直接复制使用**。填写想设置的模块，不填的留空：

```
==================== 一、网站基本信息 ====================
网站名称：                                  ← 【必填】
网站Logo：                                  ← 【必填】支持本地路径或服务器路径
网站ICO图标：                               ← 【选填】
网站邮箱：                                  ← 【必填】
网站默认语言：                              ← 【选填】不填则保持当前
网站时区：                                  ← 【选填】不填则保持当前
网站默认货币：                              ← 【选填】不填则保持当前

==================== 二、消息通知 ====================
店铺名称：                                  ← 【选填】不填则使用网站名称
店铺Logo：                                  ← 【选填】不填则使用网站Logo
Logo宽度（px）：                            ← 【选填】不填默认100
回复邮箱地址：                              ← 【选填】不填则使用网站邮箱
发件人显示名称：                            ← 【选填】
联系电话：                                  ← 【选填】
商家收单通知邮箱：                          ← 【选填】不填则不发送

--- 以下SMTP，填写则自动视为独立模式 ---
SMTP服务器：                                ← 【独立模式必填】
SMTP发件人：                                ← 【选填】大多与SMTP账号相同
SMTP账号：                                  ← 【独立模式必填】
SMTP密码：                                  ← 【独立模式必填】真实密码
SMTP端口：                                  ← 【独立模式必填】
SMTP加密方式：                              ← 【选填】tls/ssl/starttls

==================== 三、多语言 ====================
添加语种（逗号分隔）：                      ← 【选填】
删除语种（逗号分隔）：                      ← 【选填】

==================== 四、多货币 ====================
添加货币（逗号分隔）：                      ← 【选填】
删除货币（逗号分隔）：                      ← 【选填】

==================== 五、B2B配置（仅B2B店铺，B2C展示时整段移除） ====================
商品价格展示（1=展示 2=不展示）：          ← 【选填】
询盘电话字段（1=必填 2=选填 3=隐藏）：     ← 【选填】

==================== 六、网站首页SEO ====================
（以下两种方式任选一种）

--- 方式一：直接提交SEO ---
seo标题：                                  ← 【必填】
seo描述：                                  ← 【必填】
seo关键词：                                ← 【必填】英文逗号分隔

--- 方式二：告诉我做什么的 ---
店铺描述（我来生成SEO）：                  ← 【选填】
```

---

## 一、网站基本信息

### 1.1 用户提交信息

用户需要提交以下字段：

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `site_name` | string | **必填** | 网站名称 |
| `site_logo` | string | **必填** | 网站 Logo（服务器路径或本地文件路径） |
| `site_ico` | string | 选填 | 网站 ICO 图标（服务器路径或本地文件路径） |
| `site_email` | string | **必填** | 网站邮箱 |
| `language` | string | 选填 | 语言代码（需从店铺语言列表中取值） |
| `timezone` | string | 选填 | 网站时区（需从时区列表中取值） |
| `currency` | string | 选填 | 货币代码（如 `EUR`）。设置见 [基础货币工作流](./system-settings/workflow-currency.md) |

### 1.2 校验逻辑

1. 检查必填项（`site_name`、`site_logo`、`site_email`）是否完整提供
2. 如果有任意必填项缺失 → **不执行本部分配置**，提醒用户："网站基本信息未完整配置，缺失字段：xxx"
3. 如果必填项全部填写 → 执行配置

### 1.3 Logo/ICO 图片处理

> ⚠️ **禁止将 base64 字符串通过对话上下文中转。长字符串会被截断导致图片损坏。**

如果 `site_logo` 或 `site_ico` 是本地文件路径，用 Node.js 一行命令**直接生成 JSON 并上传**，不经过对话传递 base64：

```bash
# 步骤 1：生成 JSON（base64 直接写入文件，不经过对话）
node -e "const fs=require('fs');const b=fs.readFileSync('path/to/logo.png').toString('base64');fs.writeFileSync('temp/_logo_upload.json',JSON.stringify({image_base64encode:b,image_name:'logo.png',group_type:'common'}));console.log('OK')"

# 步骤 2：上传
node scripts/proxy/api-call.js POST /api/skill/base-image/upload --data temp/_logo_upload.json
```

> 禁止做法：PowerShell `Set-Clipboard` → 复制 base64 → 手动拼接 JSON

上传成功后使用返回的 `data.path` 作为 `site_logo` / `site_ico` 的值。

如果 `site_logo` / `site_ico` 已是服务器路径（如 `/common/...`），则直接使用。

### 1.4 语言与时区合法性校验

**language 字段**：必须从店铺语言列表中取值，不可随意填写。

```bash
node scripts/proxy/api-call.js POST /api/skill/base/get-shop-languages
```

取响应 `data.shop_language_list[].code` 中存在的值。

**timezone 字段**：必须从系统时区列表中取值，不可随意填写。

```bash
node scripts/proxy/api-call.js POST /api/skill/base/get-timezone-list
```

取响应 `data[].key` 中存在的值。

### 1.5 执行配置

> ⚠️ **全量保存规则**：Basic-set 是全量覆盖，必须先 get 获取全部字段 → 修改需要的字段 → set 传回完整 JSON。

**步骤 1：获取当前配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get
```

**步骤 2：将用户提交的数据覆盖到获取的配置之上**

将用户提交的 `site_name`、`site_logo`、`site_ico`、`site_email`、`language`、`timezone` 等字段覆盖到 GET 返回的 `data` 对象上。

关键约束：
- ⚠️ basic-get 返回的 `currency` 字段**必须丢弃**，不可传给 basic-set（传递会导致保存失败）
- `language` 必须从 `base/get-shop-languages` 的 `shop_language_list[].code` 取值
- `timezone` 必须从 `base/get-timezone-list` 的 `data[].key` 取值
- 用户未提交的字段**保持原值**，不要清空

**步骤 3：保存配置**

```bash
node scripts/proxy/api-call.js POST /api/skill/system-setting/basic-set --data temp/_basic_set.json
```

完整 JSON 示例：

```json
{
    "site_status": 1,
    "site_name": "My Store",
    "site_logo": "/common/15/image/2026/07/11/xxx.webp",
    "site_ico": "",
    "site_email": "customer@example.com",
    "language": "en",
    "timezone": "Asia/Shanghai",
    "order_guest_query": 1,
    "order_number_prefix": "",
    "order_number_suffix": "",
    "handle_type": 1
}
```

### 1.6 验证并反馈

保存后重新获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get
```

将响应数据整理成易读格式反馈给用户。

### 1.7 设置默认货币（选填）

> 仅在用户提交了 `currency` 字段时执行。保存默认货币后必须重新读取并验证；仍配置多种货币时再核对其他货币相对于新默认的汇率。实际只有一种货币时不必调用外部汇率接口。
> 完整流程见 [基础货币设置工作流](./system-settings/workflow-currency.md)。

```bash
# 步骤 1：读取当前货币集合与实际额度，按 docs/currency/saas-limits.md 判断切换规则
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-currency
# → code 200：目标必须是系统有效代码，但不要求已经配置在当前列表中
# → SaaS实际只有一种货币：允许新默认替换旧货币，不需要先添加
# → SaaS已配置多种：切换到新货币会增加一个名额；不得超额或擅自删除原有货币
# → code 10000014（无插件权限）或其他错误：停止当前流程，不切换接口绕过

# 步骤 2：设置基础货币
node scripts/proxy/api-call.js POST /api/skill/system-setting/basic-set-currency-code --data temp/_currency_code.json

# 步骤 3：验证
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get
# → 确认 data.currency === 目标值
# → 100407012（超额）或100407011（额度异常）立即停止，不执行后续保存

# 步骤 4：重新获取保存后的配置；只有一种货币则验证默认汇率为1并完成
# 4.1 必须用切换后的新列表，不能复用旧列表把已替换的默认货币重新加入
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-currency

# 4.2 仍有多种货币时，获取其他货币相对于新默认的最新汇率（第三方服务，可能失败）
node scripts/proxy/api-call.js POST /api/skill/addons-currency/init-currency-rate --data temp/_rate_req.json
# → 如 code !== 200：告知用户"汇率更新失败，基础货币已设置成功"，跳过 4.3-4.4

# 4.3 更新 rate 后保存（enable→currency_enable, list→currency_list）
node scripts/proxy/api-call.js POST /api/skill/addons-currency/save-currency --data temp/_currency_save.json

# 4.4 验证汇率已更新
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-currency
```

---

## 二、消息通知（邮件配置）

### 2.1 用户提交信息

如果用户没有提交以下信息，则 **忽略本部分逻辑**。

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `store_name` | string | 选填 | 店铺名称。为空时使用网站基本信息中的 `site_name` |
| `store_logo` | string | 选填 | 店铺 Logo。为空时使用网站基本信息中的 `site_logo` |
| `store_logo_width` | string | 选填 | Logo 宽度（px）。为空时默认 `100` |
| `email_address` | string | 选填 | 回复邮箱地址。为空时使用网站基本信息中的 `site_email` |
| `email_from` | string | 选填 | 发件人显示名称 |
| `phone` | string | 选填 | 联系电话号码 |
| `merchant_receive_order_email` | string | 选填 | 商家接收订单通知邮箱。填写后顾客支付完成时同步发送通知给商家。不填写则不发送商家邮件 |
| `smtp_force_use_admin` | string | 选填 | 配置模式：`1` 托管配置，`2` 独立配置。用户提交了 SMTP 信息时自动设为 `2` |
| `smtp_host` | string | 条件必填 | SMTP 服务器地址。独立模式时必填 |
| `smtp_from` | string | 选填 | SMTP 发件人参数 |
| `smtp_account` | string | 条件必填 | SMTP 账号。独立模式时必填 |
| `smtp_password` | string | 条件必填 | SMTP 密码。独立模式时必填 |
| `smtp_port` | string | 条件必填 | SMTP 端口。独立模式时必填 |
| `smtp_encryption_type` | string | 选填 | 加密方式：`tls` / `ssl` / `starttls` |

### 2.2 校验逻辑

1. 如果没有提交任何字段（整个消息通知部分为空）→ **忽略本部分**
2. 判断配置模式：
   - 如果用户提交了 `smtp_host` / `smtp_account` / `smtp_password` 任一 → 视为**独立模式**，此时 `smtp_host`、`smtp_account`、`smtp_password`、`smtp_port` 为**必填**
   - 否则 → 视为**托管模式**，SMTP 字段不需要
3. 独立模式时检查 SMTP 必填项是否完整。如有缺失 → **不执行本部分**，提醒用户："邮件配置未完整填写，缺失字段：xxx"
4. 必填项全部完整 → 执行配置

### 2.3 Logo 字段解析规则

保存前按以下优先级确定 `store_logo`：

1. 用户提供了服务器路径（以 `/common/` 或 `/product/` 开头）→ 直接使用
2. 用户提供了本地文件路径 → 按照 [§1.3 Logo/ICO 图片处理](#13-logoico-图片处理) 的方法上传（Node.js 一步法），取返回的 `data.path`
3. 用户未提供 Logo → 调 `basic-get` 获取 `data.site_logo`
4. 以上全部未获取到 → **提示用户需要提供店铺 Logo**

### 2.4 数据覆盖逻辑

> **处理步骤**：先 get → 覆盖 → 第 2.5 节补全默认值 → set 保存

**步骤 1：获取当前配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-notice/get
```

**步骤 2：将用户提交的数据覆盖到获取的配置之上**

### 2.5 数据补全处理（覆盖后执行）

> `email_status`（邮件总开关）：用户未提交时默认设为 `1`（开启）。set 接口必填。

覆盖完成后，按以下规则补全/替换值：

| 条件 | 处理 |
|------|------|
| `store_name` 为空 | → 使用网站基本信息中的 `site_name` |
| `store_logo` 为空 | → 使用网站基本信息中的 `site_logo`（需先按 Logo 解析规则处理） |
| `store_logo_width` 为空 | → 设为 `"100"` |
| `email_address` 为空 | → 使用网站基本信息中的 `site_email` |
| `email_status` 未设置 | → 设为 `1`（开启） |
| 用户提交了 `smtp_host` / `smtp_account` / `smtp_password` 任一 | → `smtp_force_use_admin` 设为 `"2"`（独立配置） |
| `smtp_force_use_admin = 1`（托管模式）时 | → SMTP 字段全部移除或设为空，不提交 |

### 2.6 保存前 SMTP 验证

如果 `smtp_force_use_admin = 2`（独立模式），保存前需要验证 SMTP 连通性：

**先检测密码是否脱敏或占位**：

```smtp_password 含有以下任一模式？
  │
  ├─ "****"（API 存储的脱敏格式）→ 脱敏值
  ├─ 全为同一字符（如 "xxxxxxxx"、"******"）→ 用户占位符
  ├─ 长度 < 6 → 明显不是真实密码
  └─ 以上任一 → 脱敏/占位，使用 GET 返回的已存储密码，跳过验证，直接保存
  │
  └─ 都不是 → 真实密码 → 调 verify-smtp.js 验证
```

**验证命令**（仅真实密码时执行）：

```bash
# Windows PowerShell:
Get-Content temp/_smtp_check.json | node scripts/notice/verify-smtp.js
# Mac / Linux:
cat temp/_smtp_check.json | node scripts/notice/verify-smtp.js
```

如果验证失败 → ❌ 禁止保存，将错误原因告知用户并要求修正。

### 2.7 保存配置

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-notice/set --data temp/_notice_save.json
```

注意：`store_logo` 保存前按 Logo 解析规则处理。`smtp_password` 脱敏时原样提交。

### 2.8 验证并反馈

保存后重新获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-notice/get
```

---

## 三、多语言

### 3.1 用户提交信息

用户提交语种修改信息，格式：逗号分隔的语言简码。

- 添加的语种：`de,en,fr,ja`（选填）
- 删除的语种：`cn`（选填）

如果用户不提交，则 **忽略本部分逻辑**。

### 3.2 检测多语言插件并开启

**步骤 0：检测插件**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-language/get
```

- `code === 200` → 插件存在，继续
- `code 10000014`（message 含 `addons not permit`）→ 店铺无多语言插件，**跳过整个第三部分**

**步骤 1：获取当前配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-language/get
```

**步骤 2：开启并保存**

> ⚠️ 全量覆盖，在 get 返回结果上**仅修改 `status` 为 `1`（开启）**，其他字段保持 get 结果的原值，不做任何改动。

```bash
# 从 get 结果中取出完整 5 字段 → 仅将 status 改为 1 → 提交完整 JSON
node scripts/proxy/api-call.js POST /api/skill/addons-language/set --data temp/_lang_config.json
```

### 3.3 编辑店铺语言

**步骤 1：获取当前已配置语言**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-language/get-languages
```

**步骤 2：获取系统支持的全部语言**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-language/get-all-languages
```

**步骤 3：处理语言增删**

- 如果要添加的语言在已配置语言中已存在 → 跳过，不添加
- 如果要删除的语言在已配置语言中不存在 → 跳过，不删除
- 从 `get-all-languages` 的结果中取需要添加语言的完整信息（`code`、`chinese_name`、`origin_name`、`english_name`、`full_code`）
- 生成最终的 `language_list`（包含所有现有语言 + 新增语言 - 删除语言）

**步骤 4：保存店铺语言**

> ⚠️ 全量替换：传入的 `language_list` 即为最终生效列表，未包含的语言将被移除。

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-language/save-language --data temp/_lang_list.json
```

每个语言项的格式：

```json
{
    "code": "en",
    "chinese_name": "英语",
    "origin_name": "English",
    "english_name": "English",
    "full_code": "en-US",
    "position": 1
}
```

### 3.4 验证并反馈

保存后重新获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-language/get-languages
```

---

## 四、多货币

### 4.1 用户提交信息

用户提交货币修改信息，格式：逗号分隔的货币代码。

- 添加的货币：`USD,GBP,CAD`（选填）
- 删除的货币：`CNY`（选填）

如果用户不提交，则 **忽略本部分逻辑**。

### 4.2 检测多货币插件并开启

**步骤 1：获取当前配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-currency
```

**步骤 2：处理插件状态**

- `enable === 1` → 已开启，继续
- `enable === 2` → 需开启。在 save-currency 时将 `currency_enable` 设为 `1`
- 返回插件不存在错误（code 10000014）→ 店铺无多货币插件，**跳过整个第四部分**

### 4.3 编辑货币列表

**步骤 1：获取系统支持的全部货币**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-all-currencys
```

**步骤 2：处理货币增删**

- 如果要添加的货币在已配置货币中已存在 → 跳过，不添加
- 如果要删除的货币在已配置货币中不存在 → 跳过，不删除
- 从 `get-all-currencys` 的结果中取需要添加货币的完整信息（`code`、`name`、`title`、`symbol`、`flag`、`currency_symbol_pos`）

**步骤 3：获取汇率**

将所有新添加货币的代码收集，一次性获取实时汇率：

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-currency/init-currency-rate --data temp/_rate_req.json
# → 如 code !== 200：告知用户"汇率更新失败"，跳过多货币部分
```

**步骤 4：构建最终 `currency_list`**

已有货币带 `id`，新增货币不带 `id`（或传 `0`）。每个货币项结构：

```json
{
    "id": 1,
    "code": "USD",
    "name": "United States Dollars (USD)",
    "title": "美元(USD)",
    "symbol": "$",
    "rate": 1.14370748,
    "position": 1,
    "flag": "/system/currencys/usd.png",
    "currency_symbol_pos": "left"
}
```

### 4.4 保存货币配置

> ⚠️ **字段名不同**：get 返回 `enable` → set 用 `currency_enable`；get 返回 `list` → set 用 `currency_list`。

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-currency/save-currency --data body.json
```

### 4.5 更新汇率信息

保存成功后，再调用汇率接口获取所有已配置货币的最新汇率，更新到 `currency_list` 中再保存一次。

**步骤 1：获取保存后的配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-currency
```

从返回 `data.list` 获取所有已配置货币的 `code`。

**步骤 2：获取所有已配置货币的实时汇率**

| `currency_codes` 参数值 | 说明 |
|-------------------------|------|
| 取步骤 1 中所有 `code` 的完整列表 | 包括原有货币和新添加的货币，全部更新汇率 |

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-currency/init-currency-rate --data temp/_rate_req.json
# → 如 code !== 200：告知用户"汇率更新失败"，保持原有汇率
```

**步骤 3：将新汇率值写入 `currency_list` 并再次保存**

将 GET 回复中 `data.currency_list` 每一项的 `rate` 字段，替换为汇率接口返回的对应值。字段改名规则不变（`enable`→`currency_enable`、`list`→`currency_list`）。

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-currency/save-currency --data body.json
```

### 4.6 验证并反馈

保存后获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-currency/get-currency
```

---

## 五、B2B 店铺配置

> 如果店铺类型**不是 B2B**（`shop_type ≠ 20`），则 **忽略本部分配置**。

### 5.1 用户提交信息

B2B 店铺才有的设置（选填）：

| 字段 | 类型 | 说明 |
|------|------|------|
| `show_price` | int | 商品价格展示：`1` 展示，`2` 不展示。选填 |
| `inquire_phone_status` | int | 询盘电话字段：`1` 必填，`2` 选填，`3` 隐藏。选填 |

如果用户不提交，则 **忽略本部分逻辑**。

### 5.2 执行配置

> ⚠️ **全量覆盖**：set 漏传字段会静默重置为默认值。

**步骤 1：获取当前配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/shopb2b/get
```

**步骤 2：将用户提交的数据覆盖**

**步骤 3：保存配置**

```bash
node scripts/proxy/api-call.js POST /api/skill/shopb2b/set --data body.json
```

```json
{
    "show_price": 2,
    "inquire_phone_status": 2
}
```

### 5.3 验证并反馈

保存后获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/shopb2b/get
```

---

## 六、网站首页 SEO

### 6.1 用户提交信息

> 以下两种方式**任选一种**即可，不需要同时提交。如果都不提交则跳过。
>
> ⚠️ **语言一致性规则**：SEO 文字语言必须与店铺默认语言一致。先通过 `basic-get` 获取 `data.language` 确定店铺默认语言，再做后续处理。

**方式一：直接提交 SEO 三要素**

用户可直接填写。保存前**检查语言**：
- 用户提交的文字语言与店铺默认语言一致 → 直接保存
- 不一致 → **必须先翻译成店铺默认语言再保存**

```
# 网站首页 SEO 设置
seo_title：优质产品在线选购 | 时尚潮流      ← 首页标题，建议≤160字符
seo_description：高品质商品在线选购...     ← 首页描述，建议≤500字符
seo_keywords：product,online shop         ← 关键词，英文逗号分隔
```

**方式二：告诉我是做什么的，我来生成 SEO**

示例：
```
我卖的是无人机和遥控模型，帮我生成首页 SEO。
```

Agent 根据描述生成 SEO 时：
1. 先通过 `basic-get` 获取店铺默认语言
2. **用默认语言生成** SEO 标题、描述、关键词
3. 如果用户提的是中文但店铺默认是英文 → 生成英文 SEO
4. 🚫 **禁止在 SEO 中追加网站名称**（铁律 D.6），SEO 三要素仅描述业务内容

> 如果用户没有提交任何 SEO 相关 → 忽略本部分逻辑

### 6.2 执行保存

> ⚠️ **结构不对称**：get 返回 `{ url, seo: {...} }`，set 要扁平顶层三字段。

**步骤 0：获取店铺默认语言**（语言一致性，必须在生成/保存前执行）

```bash
node scripts/proxy/api-call.js GET /api/skill/system-setting/basic-get
# 取 data.language 确定店铺默认语言
```

**步骤 1：生成/整理 SEO 内容**

| 方式 | 语言处理 |
|------|----------|
| 方式一（用户直接提交） | 检查用户提交文字的语言 → 与默认语言不一致则**翻译后再保存** |
| 方式二（Agent 生成） | **直接用默认语言生成** SEO 三要素 |

**步骤 2：获取当前 SEO 配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-siteseo/get
```

**步骤 3：将处理后的数据覆盖到 `data.seo` 下的三个字段**

**步骤 4：以扁平结构保存**

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-siteseo/set --data body.json
```

### 6.3 验证并反馈

保存后获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-siteseo/get
```

---

## 七、Google SEO 结构化数据

> 该部分**不需要用户提交信息**，直接执行即可。

### 7.1 执行配置

> ⚠️ 全量覆盖：三个字段必须同时提交。

**步骤 1：获取当前配置**

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-goseo/get
```

**步骤 2：将三项全部设为开启**

| 字段 | 设置值 | 说明 |
|------|:------:|------|
| `logo_status` | `1` | Logo 徽标：开启 |
| `sitelinks_search_box` | `1` | 网站链接搜索框：开启 |
| `product_review` | `1` | 商品信息：开启 |

**步骤 3：保存配置**

```bash
node scripts/proxy/api-call.js POST /api/skill/addons-goseo/set --data body.json
```

```json
{
    "logo_status": 1,
    "sitelinks_search_box": 1,
    "product_review": 1
}
```

### 7.2 验证并反馈

保存后获取配置，展示给用户确认：

```bash
node scripts/proxy/api-call.js GET /api/skill/addons-goseo/get
```

---

## 整体执行流程总结

```
用户提交数据
  │
  ├─ 判断店铺类型（B2C=10 / B2B=20）
  │
  ├─ 一、网站基本信息 ────────────── 必填完整则执行
  │   先 basic-get → 覆盖 → basic-set → (可选) 按 workflow-currency 设置基础货币 → basic-get 验证
  │
  ├─ 二、消息通知（邮件配置）─────── 有提交则执行
  │   先 get → 覆盖 → 补全默认值 → SMTP验证(独立模式) → set → get 验证
  │
  ├─ 三、多语言 ────────────────── 有提交则执行
  │   开启插件(get→仅改status=1→set) → 获取已配置语言 → 增删处理 → save-language 保存 → get-languages 验证
  │
  ├─ 四、多货币 ────────────────── 有提交则执行
  │   获取配置 → 增删 + 汇率 → save-currency 保存 → 更新汇率 → save-currency → get 验证
  │
  ├─ 五、B2B 配置 ──────────────── 仅 B2B且有提交则执行
  │   shopb2b get → 覆盖 → set → get 验证
  │
  ├─ 六、网站首页 SEO ──────────── 有提交或可生成则执行
  │   先 siteseo get → 覆盖 → set → get 验证
  │
  └─ 七、Google SEO 结构化数据 ──── 自动执行
      先 goseo get → 全开 → set → get 验证
```


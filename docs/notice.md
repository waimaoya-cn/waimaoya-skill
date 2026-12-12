# 消息通知 (Notice)

> 子文档目录：`docs/notice/`。
> 插件：Addons Notice — 邮件通知 & 短信通知配置管理。

## 概念

消息通知插件用于发送邮件和短信。它提供两套独立的配置体系：

- **邮件配置** — 配置 SMTP、店铺信息、发送行为等，管理所有邮件模版（订单通知、顾客信息、营销策略、商家邮件共 4 大类）
- **短信配置** — 配置阿里云短信服务（AccessKey），用于发送短信通知

## 概念层级

```
消息通知
  ├── 邮件配置 (email config)
  │   ├── 基础信息：store_name / store_logo / email_from / email_address
  │   ├── 发送行为：contacts / newsletter / b2b-inquire / b2c-inquire
  │   └── SMTP 配置：托管模式(1) / 独立配置(2)
  │
  ├── 邮件模版 (email theme)
  │   ├── 分类（category）：1=订单通知 / 2=顾客信息 / 3=营销策略 / 4=商家邮件
  │   ├── 类型（type）：欢迎注册 / 订单确认 / 发货通知 / 取消 / 退款 / 召回…共 16 种
  │   └── 多语言版：每种 type+category 可对应多个 lang_code 的模版
  │
  └── 短信配置 (sms config)
      └── 阿里云短信：托管模式(1) / 独立配置(2) — key_id + key_secret
```

## 核心关系

- `category`（分类）与 `type`（类型）是两套独立的枚举体系，互不关联
- 一个 `type` 可归属不同 `category`；同一 `category` 下含多种 `type`
- 默认可在 `type` + `category` + `lang_code=default` 组合有一个默认模版
- 多语言模版额外存储：`type` + `category` + `lang_code`（非 default）

## 使用流程

### 邮件配置流程

```
获取当前配置 (email-config-get)
  → 在返回数据上修改字段
  → 保存 (email-config-set)
```

### 邮件模版编辑流程

```
获取模版列表 (theme-list)
  → 获取指定模版详情 (theme-info)
  → 获取可用 Liquid 变量
  → 修改 subject / body_html
  → 调用更新 (theme-update)
  → 测试发送 (theme-test-send)
```

### 多语言模版流程

```
获取模版详情/列表 → 获取 type + category
  → 获取该组合下的多语言模版列表 (theme-get-languages)
  → 遍历语言列表：
    - 已有 → 更新 (theme-save-languages, id 有值)
    - 没有 → 新建 (theme-save-languages, id 为空)
    - 多余 → 删除 (theme-delete-languages)
```

## API 一览

### 邮件配置（2 个）

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取邮件配置 | `/api/skill/addons-notice/get` | GET | 查看/修改前获取当前配置 | [email-config-get](./notice/email-config-get.md) |
| 保存邮件配置 | `/api/skill/addons-notice/set` | POST | 修改后保存（全量覆盖） | [email-config-set](./notice/email-config-set.md) |

### 邮件类型与分类（2 个）

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 邮件分类列表 | `/api/skill/addons-notice/get-email-categorys` | GET | 获取 4 大类枚举 | [categorys](./notice/categorys.md) |
| 邮件类型列表 | `/api/skill/addons-notice/get-email-types` | GET | 获取 16 种类型枚举 | [types](./notice/types.md) |

### 邮件模版 CRUD（8 个）

| 操作 | 路径 | 方法 | 何时用 | 详见 | ⚠️ |
|------|------|:---:|--------|------|-----|
| 模版列表 | `/api/skill/addons-notice/list` | GET | 查看全部邮件的当前模版 | [theme-list](./notice/theme-list.md) |
| 模版详情 | `/api/skill/addons-notice/info` | GET | 获取单个模版完整内容 + Liquid 变量 | [theme-info](./notice/theme-info.md) |
| 模版更新 | `/api/skill/addons-notice/update` | POST | 修改模版 subject/body_html | [theme-update](./notice/theme-update.md) | ⚠️ 先 info 再改 |
| 更改状态 | `/api/skill/addons-notice/change-status` | POST | 启用/禁用某模版 | [theme-change-status](./notice/theme-change-status.md) |
| 全部还原 | `/api/skill/addons-notice/reload-email-theme` | POST | 所有模版强制恢复系统默认 | [reload-all](./notice/reload-all.md) | ⚠️ 不可逆 |
| 指定还原 | `/api/skill/addons-notice/reload-special-email-theme` | POST | 单个类型模版恢复默认 | [reload-special](./notice/reload-special.md) | ⚠️ 不可逆 |
| 测试发送 | `/api/skill/addons-notice/test` | POST | 发测试邮件验证模版效果 | [theme-test-send](./notice/theme-test-send.md) |
| 获取多语言 | `/api/skill/addons-notice/get-lang-emails` | GET | 获取某 type+category 的多语言版 | [theme-get-languages](./notice/theme-get-languages.md) |

### 多语言模版（3 个）

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 保存多语言 | `/api/skill/addons-notice/lang-email-save` | POST | 新建/更新多语言模版，`id=""` 新建 / `id=数字` 更新 | [theme-save-languages](./notice/theme-save-languages.md) |
| 删除多语言 | `/api/skill/addons-notice/delete-lang-email` | POST | 删除某条多语言模版记录 | [theme-delete-languages](./notice/theme-delete-languages.md) |

### 短信配置（2 个）

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取短信配置 | `/api/skill/addons-notice/sms-get` | GET | 查看阿里云短信配置 | [sms-config-get](./notice/sms-config-get.md) |
| 保存短信配置 | `/api/skill/addons-notice/sms-set` | POST | 保存短信配置（全量覆盖，先 get 再 set） | [sms-config-set](./notice/sms-config-set.md) |

### 批量翻译工作流

> 详见 **[workflow-translate.md](./notice/workflow-translate.md)** — 完整 6 步流程（collect → extract → translate → apply → validate → save）

```bash
# 1. 收集数据
node scripts/notice/translate-email.js --collect [--mode=smart|force]

# 2. 提取文本节点（每个模版）
node scripts/notice/translate-body.js extract temp/email-translate-manifest.json <template-id>

# 3. AI agent 翻译文本节点 → 回填 body_html
# 4. 校验 HTML 完整性
node scripts/notice/translate-body.js validate temp/email-translate-manifest.json <template-id>

# 5. 保存
node scripts/notice/translate-email.js --save temp/email-translate-manifest.json
```

- **智能翻译**（`--mode=smart`，默认）：已有翻译跳过
- **强制翻译**（`--mode=force`）：全部重新翻译
- **核心约束**：HTML 标签不翻、Liquid 语法不翻、`<style>` 块保护

### SMTP 连通性验证

保存 SMTP 配置后，可用内置脚本验证连通性（零依赖，直连 SMTP 认证，不发邮件）：

```bash
'{"host":"smtp.example.com","port":"465","account":"customer@example.com","password":"pass","encryption":"ssl"}' | node scripts/notice/verify-smtp.js
```

**原理**：纯 `net` + `tls` 内置模块 → TCP/SSL 连接 → EHLO → AUTH LOGIN → 成功则 QUIT。

**输出**：`code: 200` = 认证成功 / `code: -1` = 失败（附具体原因：host 不通/端口错/加密类型不匹配/账号密码错等）。

# WaiMaoYa 系统功能介绍（问答知识库入口）

> docs/waimaoya/ 为 **WaiMaoYa 系统说明书 / 知识库**：功能介绍、B2C/B2B 支持范围、商家端后台操作指引与页面 URL。**只做检索与归纳，无 API、不做具体功能调用**（API 执行见 SKILL.md §4：api-doc.js → api-call.js）。
> **检索方式（推荐）**：先运行 `node scripts/proxy/waimaoya-doc-search.js` 拿摘要与分篇路径，需要细节才打开分篇，节省 token。

## 功能查询流程

```
用户需求 → waimaoya-doc-search.js 检索 index.json → 定位分篇 → AI 读取相关内容 → 输出功能说明/操作路径/页面完整 URL
```

> 检索只读索引（摘要+路径），命中后再打开对应分篇，避免 AI 通读全部文档、降低 token 消耗。
> **边界**：全流程为只读检索与文字归纳，不触发任何店铺 API、不做具体功能调用；需要实际操作（增删改查/装修/发布）时转入 SKILL.md §4 API 通道。
> **引用规范**：检索结果与文档引用一律使用 `docs/waimaoya/...` 相对路径（如 `docs/waimaoya/misc/payment.md`），禁止输出本机绝对路径（如盘符路径）链接。

## 页面完整 URL

分篇中列出的页面 path（如 `/addons/autocurrency/setting`）为商家端后台相对路径，**完整 URL = 店铺后台地址 + path**，例如：

```
https://your-domain.com/apimanager666 + /addons/autocurrency/setting
= https://your-domain.com/apimanager666/addons/autocurrency/setting
```

检索时可用 `--base-url=<后台地址>` 让返回结果直接给出 `fullUrl`（缺省取当前会话绑定的站点地址）。

## 快速检索

```
node scripts/proxy/waimaoya-doc-search.js --entity=<identity>   # 插件/模块详情（如 blockaccess）
node scripts/proxy/waimaoya-doc-search.js --query=<关键词>       # 功能/难题检索（如 退款）
node scripts/proxy/waimaoya-doc-search.js --b2c / --b2b         # 按店铺类型列出支持清单
node scripts/proxy/waimaoya-doc-search.js --type=<n>             # 按插件类型（1/2/3/5/7/8/9/10/11）
node scripts/proxy/waimaoya-doc-search.js --page=<url片段>       # 按页面 URL 反查所属插件/模块
node scripts/proxy/waimaoya-doc-search.js --module=<模块>        # 系统模块
node scripts/proxy/waimaoya-doc-search.js --list                 # 各分区条目统计
node scripts/proxy/waimaoya-doc-search.js --query=<关键词> --snippet      # 附带文档片段，直接供 AI 归纳
```

## 内容分区

| 功能 | 文档 | 说明 |
|------|------|------|
| 系统介绍 | [about.md](./waimaoya/about.md) | WaiMaoYa 系统整体介绍 |
| 插件详情 | [plugins.json](./waimaoya/plugins.json) | 160 项插件/模板：identity/type/addons_type/is_b2c/is_b2b/pages（页面多语言名称） |
| 插件分篇 | docs/waimaoya/plugins/<identity>.md | 插件功能简介/入口/操作步骤/常见问题 |
| 插件字段说明 | [plugins.md](./waimaoya/plugins.md) | plugins.json 各字段/编码说明与数据来源 |
| 系统后台菜单 | [system.json](./waimaoya/system.json) | 12 个一级模块 → 二级页面（path + 多语言名称 + B2C/B2B） |
| 系统分篇 | docs/waimaoya/system/<module>.md | 系统模块功能简介/页面入口/操作步骤 |
| 系统菜单字段说明 | [system.md](./waimaoya/system.md) | system.json 字段/模块清单/数据来源 |
| 支付方式 | [misc/payment.md](./waimaoya/misc/payment.md) | 全部支付网关配置聚合 |
| Cloudflare | [misc/cloudflare.md](./waimaoya/misc/cloudflare.md) | Cloudflare 配置/问题聚合 |
| 运维部署 | docs/waimaoya/ops/ | 宝塔/支付/SSL/邮件/翻译API等 |
| 模板开发 | docs/waimaoya/theme/ | Liquid 模板二次开发（WaiMaoYa-5.0） |
| 其他 | docs/waimaoya/misc/ | FAQ/OpenAPI 简略/Webhook/系统配置等 |
| 检索索引 | _index.json / _guide-mapping.json | 生成器自动产出 |

## 扩展约定

- 插件/系统分篇由官方文档归纳生成，可手工补充，生成器重跑不覆盖；目录约定见 plugins/README.md 与 system/README.md。
- 数据更新：重跑 `gen-waimaoya-docs.js`（plugins/system 数据）+ `gen-waimaoya-guide.js`（官方文档归纳，源文档仅开发机存在，打包后无需）。
- 分篇/索引为打包内容，运行时不依赖源文档目录。

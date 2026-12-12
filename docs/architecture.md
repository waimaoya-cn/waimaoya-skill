# 架构与核心模块

## 目录结构

```
SKILL.md                    规则（精简，不含 API 参数）
scripts/
  proxy/
    api-call.js             通用 API 代理（exec 调用入口）
    api-doc.js              API 参数查询工具（新）
  base/
    site-config.js          配置 / init 数据读写
    api-client.js           通用 HTTP 客户端（含插件校验）
    check-config.js         检测配置状态
    save-config.js          保存 URL+Token + 拉取 init
  collection/
    create.js               专辑创建（复杂业务脚本）
  product-csv-import/、review-csv-import/               CSV 导入
  image/                    本地图片上传（AI 生成见 image-gen/）
  init/
    get-addons.js           获取已安装插件列表
  product/
    check-delete-permit.js  删除许可管理
docs/
  schemas/                  ★ API 结构化参数（JSON，9 个模块）
  architecture.md           本文件
  extending.md              扩展指南
  <module>.md              模块注意事项（非参数内容）
  product-csv-import/、review-csv-import/               CSV 导入文档
系统用户数据目录/waimaoya-shared/  持久化配置（跨版本、跨 Agent）
```

## 设计原则

### Schema 驱动（v2 新架构）

- API 的参数信息集中存储在 `docs/schemas/<module>.json`
- Agent 通过 `node scripts/proxy/api-doc.js` 查询参数，不检索 markdown
- 新增模块只需：① 创建 schema.json ② 更新模块一览表
- 仍保留 `docs/<module>.md` 用于非参数内容（工作流说明、注意事项）

### api-doc.js 用法

```bash
node scripts/proxy/api-doc.js                    # 列出所有模块
node scripts/proxy/api-doc.js --module=product   # 模块所有 API
node scripts/proxy/api-doc.js --api=product/list # API 详细参数
node scripts/proxy/api-doc.js --search=删除       # 搜索
```

## api-client — 通用 HTTP 客户端

```js
const api = require('../base/api-client');
api.get(path)     // → { code, data, message }
api.post(path, body)
api.put(path, body)
api.del(path)
```

**路径校验**：`/api/xxxx/...` 直接请求；`/api/apps/{addon}/...` 先查 `init.data.addons` 是否存在。

**响应处理**：自动检测 JSON 解析失败，区分 HTML 异常（PHP ErrorException）和网络错误。

## site-config — 配置与数据读取

```js
const cfg = require('../base/site-config');
cfg.getCurrentConfig()    // → { url, token }
cfg.getCurrentInitData()  // → { data: { addons, ... }}
cfg.isConfigured()        // → boolean
cfg.hasInitData()         // → boolean
cfg.getConfig(domain)     // 跨站点读取
cfg.getInitData(domain)
```

## api-call — 通用 API 代理

所有 API 调用通过此入口，自动读取当前会话配置：

```
node scripts/proxy/api-call.js <METHOD> <PATH> [BODY_JSON]
```

宿主有稳定会话变量时会自动识别；否则必须带 `env: { WAI_MAO_YA_SESSION: "<标识>" }`。

## 扩展指引

详见 [extending.md](./extending.md)。

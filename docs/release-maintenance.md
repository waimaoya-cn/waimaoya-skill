# 发布维护与升级边界

## v6 安装与迁移

- 唯一发布标识是 `package.json` 的 `name/version`、`package-lock.json` 与 `SKILL.md` 元数据：`waimaoya-site-manager-v6` / `6.0.0`。历史文档里的 v6.xx/v7.xx 只是规则修订记录，不做全局替换。
- 直接修改已安装主目录。升级时关闭该 Skill 的进行中任务，重命名主目录、更新调用路径，让宿主重新发现入口；不要同时启用旧版和新版，也不要建立开发副本后漏同步。
- 持久配置仍在系统用户数据目录的 `waimaoya-shared`，不因 v6 改名移动或复制凭据。默认 temp 命名空间随包名变化；旧工作流、确认与验收文件不自动迁移。明确续做旧业务前回读当前商城、重新核对范围与证据，不复制旧确认绕过门禁。
- 不要求别的 Agent 安装 Codex。CLI 的核心功能要求 Node 18+；原生模块在目标设备安装；图片编码和浏览器能力按 INSTALL.md 实测。

## 单一事实源

`docs/schemas/*.json` → `api-registry.js` → API 文档查询、参数验证、操作风险分类、实际调用端点门禁。修改 schema 后运行 `node scripts/proxy/gen-index.js` 同步索引与意图映射；维护源是该生成器中的 curated 路由，不只改生成结果。

没有登记的地址/方法不能通过 `--no-validate` 绕过。GET 不一定无副作用：GEO 开关、缓存刷新、sitemap 生成用 `mutates` 标记；关闭 GEO 仍需高风险确认。查询型 POST 保留官方方法，不能擅自改为 GET。

`node scripts/base/api-contract-audit.js` 检查注册表、业务脚本静态端点与意图路由。开发者可额外传 `--source-dir=<官方文档目录> --out=temp/release/api-audit.json` 比较官方接口及顶层参数；用户运行不依赖这份源目录。字段差异是复核候选：嵌套字段、条件必填以及官方文档与服务端版本差异不能机械覆盖。

已复核的上游差异：税率删除文档的地址栏重复写了 `-tax`，其 cURL 与服务端 action 均为 `delete-custom-tax`；短期渲染预览接口另见 `docs/shop-info/render_preview_token.md`。权限字段和多货币位置字段按当前服务端的条件必填/省略保留语义维护，不用旧文档的“一律必填”覆盖。

## 工作流职责

- 建站调度继续使用已有 DAG、范围和交付门禁；独立装修和建站共用同一装修管线，不再增加一套状态机。
- GEO 确认和执行共享 `scripts/geo/workflow-contract.js`：范围、等级、会话/绑定、依赖校验统一；引擎不代替 AI 内容判断或用户授权。
- `geo-runner --scope=full/--reset` 仅在明确要求新一轮全量时归档。普通继续用 resume；增量先刷新完整源快照，再计算目标子集，重开受影响下游任务但不重新扩大确认范围。
- 确认范围 products/custom 跳过实体写入，entities 跳过商品写入/优化。custom 当前明确指 `product_ids`，不是任意实体 ID 混合列表；混合需求需拆分并分别确认。
- 等级 1 字段绝不改；等级 2 有值不改；keep 保留 handle；应用时回读再次约束，不仅依赖生成文案自觉遵守。
- GEO/优化保存失败不自动重放，runner 普通 resume 不重跑 failed/running。先核对线上结果，再显式调整任务状态；残留锁必须先确认所属进程已结束，不自动删锁。读操作重试需注册表显式 `retrySafe`，参数每次保持相同。
- 不因文件存在而跳过 research-gate；商品和实体报告分别保存；entities 验收不强制商品产物。公开知识视图验收仍由 verify-all 调用，llms 十组链接规则不变。

## 发布测试

发布检查会扫描实际 ZIP 白名单中的文档和脚本，阻断常见密钥格式、凭据字面值、个人机器路径、绝对本地文档链接、包内凭据文件和本地 npm 依赖。诊断只输出相对文件名、行号、规则，不输出命中值；任何疑似真实凭据仅做删除/占位处理，不尝试联网验证。扫描不是完整安全审计，新增凭据格式仍需人工复核。

允许运行时根据当前系统发现浏览器/Python，允许用户明确指定业务输入文件及外部数据目录；这不等于依赖开发者电脑。平台测试中的虚构绝对路径、知识库中的服务端配置示例不是运行默认值。普通用户不需要官方文档源目录或其他 Skill；知识库生成器仅供维护者显式运行，生成结果已随包提供。

```bash
npm run check
npm test
npm run test:images
npm run test:browser
npm run release-check
node scripts/base/build-package.js --out=<Skill外部临时目录>/waimaoya-site-manager-v6.zip
```

测试 ZIP 在外部 temp 解压检查根目录、依赖与核心命令，仅是分发验证，不作为开发副本。用户未请求 ZIP 交付时，不生成桌面正式包。Windows 实测、跨平台路径模拟、macOS/Linux 实机测试、真实店铺验收分别报告；离线或模拟通过不能宣称全部 API 线上可用。

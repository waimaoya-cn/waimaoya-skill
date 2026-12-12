# 安装与使用（WaiMaoYa Site Manager v6 · 6.0.0）

解压 ZIP 到宿主支持的 Skills 目录中的 `waimaoya-site-manager-v6/`；ZIP 内已直接包含 `SKILL.md`，不要再多套一层。已安装旧版时升级主目录，不同时保留多份启用的 v4/v5/v6；外部凭据目录不随版本改名。目录改名后让宿主重新发现 Skill，已运行任务中硬编码的旧路径需更新。

## 运行能力

| 能力 | 依赖 |
|---|---|
| API 查询、配置、绝大多数管理操作 | Node.js 18+ |
| SVG/图标渲染 | `npm ci --omit=dev` 安装当前平台的 `@resvg/resvg-js` |
| 建站/装修图片的 WebP 编码、保真压缩与尺寸适配 | Python 3 + 支持 WebP 的 Pillow（可通过 PYTHON_BIN 指定解释器） |
| XLS/XLSX/ODS 商品导入 | Python 3 + pandas + openpyxl；XLS 另需 xlrd；ODS 另需 odfpy |
| 主题最终视觉验收 | Codex Chrome/宿主真实交互 Chrome（必需）+ Playwright/CDP（辅助）；Lighthouse 需本地安装 |

发布 ZIP 不包含 `node_modules`。不要把 Windows 安装的原生模块复制到 macOS/Linux；在目标设备的 Skill 根目录执行：

```bash
npm ci --omit=dev
```

上述依赖按功能加载，不要求 API 查询用户安装全部工具。建站和独立装修的新使用图片必须经过真实 WebP 加工：缺少编码器时登记待处理图片、继续独立工作，不上传 PNG/JPG 兜底，也不宣称整站验收通过。Codex 中的图片识别和文字生图直接使用 Codex 原生视觉与 Image Generation；主题验收必须由 Codex Chrome/宿主真实交互 Chrome 完成 PC、平板、手机三端加载与视觉检查，Playwright/CDP 仅作机械回归和数值证据。运行 `npm run test:images` 验证 WebP 能力；`npm run test:browser` 仅验证本地浏览器基础能力，不代表商城最终验收。

缺失可选依赖时，相应功能必须明确提示或阻塞，不能静默伪装成功。环境检查：

```bash
node scripts/base/env-check.js
```

浏览器发现支持 `CHROME_PATH`/`CHROMIUM_PATH`、各系统安装位置及 PATH，包含 Edge；Python 支持 `PYTHON_BIN`/`WAI_MAO_YA_PYTHON`/`PYTHON` 和系统命令。路径含空格或中文时，将整个路径作为一个参数传入。Node CDP 适配器需要可用的全局 WebSocket；建议 Node.js 22+，Node.js 18 仍可执行核心 API 功能。

## 会话和持久配置

配置默认保存在与 Agent 无关的系统用户数据目录：Windows `%LOCALAPPDATA%/WaiMaoYa/waimaoya-shared`，macOS `~/Library/Application Support/WaiMaoYa/waimaoya-shared`，Linux `${XDG_DATA_HOME:-~/.local/share}/waimaoya/waimaoya-shared`。若检测到旧版 `~/.codex/data/waimaoya-shared` 且新目录尚不存在，会继续使用旧目录，避免升级后丢失绑定。可用 `WAI_MAO_YA_SHARED_DIR` 或 `WAI_MAO_YA_DATA_DIR` 指定最终目录。

会话 id 优先级：

```text
WAI_MAO_YA_SESSION
→ CODEX_THREAD_ID / AGENT_SESSION_ID / 其他宿主会话变量
→ default（仅兼容；并发写操作不推荐）
```

无法提供上述宿主会话变量的 Agent 应显式设置 `WAI_MAO_YA_SESSION`。临时文件统一写入：

```text
<OS-temp>/waimaoya-site-manager-v6/sessions/<session-id>/
```

无论安装目录是否可写，运行产物都不写进 Skill。也可设置 `WAI_MAO_YA_TEMP_DIR` 指向外部目录（包括符号链接在内，指向 Skill 内部会被拒绝）。CLI 中的 `temp/...` 参数会自动映射到当前会话目录：

```bash
node scripts/base/runtime-path.js --json
node scripts/base/temp-manager.js status
node scripts/base/temp-manager.js clean --older-than-days=7       # 仅预览
node scripts/base/temp-manager.js clean --older-than-days=7 --apply
```

图片 Provider 的选择、覆盖项和 API Key 保存在外部数据目录，不修改发布包内 `config/image-ai-config.json`。Key 只允许 stdin、受限文件或环境变量：

```bash
node scripts/image-gen/config.js use gpt-image-2
printf '%s' "$WAI_MAO_YA_IMAGE_API_KEY" | node scripts/image-gen/config.js setkey --key-stdin
```

宿主能力不得按 Agent 名称猜测，可用 `WAI_MAO_YA_HOST_CAPABILITIES` / `AGENT_MODEL_CAPABILITIES` 注入并检查：

```bash
node scripts/base/host-capabilities.js
```

## 安全配置站点

推荐通过 stdin 提交 Token，避免进入进程列表、Shell 历史和 Agent 工具日志：

```bash
# macOS / Linux
printf '%s' "$WAI_MAO_YA_TOKEN" | node scripts/base/save-config.js "https://your-domain.com/apimanager666" --token-stdin

# Windows PowerShell
$env:WAI_MAO_YA_TOKEN | node scripts/base/save-config.js "https://your-domain.com/apimanager666" --token-stdin
```

也可以使用 `--token-file=<受限权限文件>` 或环境变量 `WAI_MAO_YA_TOKEN`。不推荐把 Token 作为命令行位置参数。

随后运行：

```bash
node scripts/base/preflight-check.js
```

输出只确认凭据已加载，不回显 Token 或 Token 前缀。

## 高风险操作确认

`api-call.js` 默认校验参数。删除、发布、清空、重置等操作第一次调用会退出 4 并返回 `NEED_CONFIRM` challenge。向用户展示操作摘要并获得明确确认后：

```bash
node scripts/base/confirm-operation.js --challenge=<challenge文件>
node scripts/proxy/api-call.js POST <同一API> --data <同一数据文件> --confirm-file=<challenge文件>
```

challenge 与当前会话、店铺绑定版本、API 和请求体哈希绑定，10 分钟过期且只能使用一次。并发预约互斥；明确业务失败可重试，网络中断、超时或进程崩溃属于结果未知，必须先回读核对，禁止自动重放。重新绑定店铺会使旧确认失效。

## 发布检查

禁止直接压缩正在运行的 Skill 目录。发布前执行：

```bash
npm run check
npm run release-check
node scripts/base/build-package.js --out=<目标zip>
```

构建器使用文件白名单，递归排除 `temp`、`memory`、`node_modules`、嵌套 `SKILL.md`、备份、debug 和测试产物。

默认构建输出位于 OS temp 中，并按 `package.json.name` 命名 ZIP；`--out` 必须在 Skill 外，已有文件默认拒绝覆盖，明确需要替换时加 `--overwrite`。ZIP 根目录直接是 Skill 内容。

功能入口见 [SKILL.md](SKILL.md)。

## 发布前兼容性验收

- `npm test`：离线行为回归，包括会话隔离、翻译门禁、二段式确认、导入断点与不重复创建、建站状态机、GEO/llms、预览凭证和发布路径。
- `npm run test:images`：实际编码/解码 WebP、透明度、缩放与裁切；不是只检查 Pillow 能否 import。
- `npm run test:browser`：本机 Chromium 的三视口故障/修复样例测试，仅证明检测器能识别这些问题，不等于实际商城验收。
- 打包后从独立外部临时目录解压运行核心入口，再在目标平台安装原生依赖并实测。macOS/Linux 路径模拟不等于这些系统上的实机通过。

Agent 无原生图片/视觉/真实交互浏览器能力时须准确说明缺项，不能假定 Codex 插件名称在其他宿主存在，也不能把缺项标成通过。Python 建议使用受支持的版本；多解释器环境用 `PYTHON_BIN` 指定实际安装了依赖的解释器。Node 核心接口保持 18+，浏览器 CDP 建议使用 22+ 并检测 WebSocket。

外部图片服务生成请求不因超时或下载失败自动重新生成，避免重复计费。图片结果 URL 默认不携带 Provider Key；确需鉴权下载时，仅向明确配置的同源地址发送。缺少图片保持待处理，不通过切换服务商绕过。

升级到 v6：凭据位置仍为 waimaoya-shared；默认临时命名空间改为 waimaoya-site-manager-v6。旧 v5 工作流状态、确认和验收证据不自动继承，不能直接复制旧确认继续写入。见 [发布维护](docs/release-maintenance.md)。

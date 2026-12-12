# 图片 AI 生成

## 统一图片来源规则（vNext，覆盖旧的来源优先级描述）

所有模板装修与模板开发图片必须经统一来源解析器，顺序固定为：

1. 用户显式图片映射；
2. 当前宿主的原生图片生成能力（Node 输出任务清单，由宿主生成并回传本地文件）；
3. 用户提供的本地图片文件夹（先内容/授权/构图审查，再尺寸匹配）；
4. 用户已选择且已配置的外部 Provider；
5. 示例模板原图下载、本地化、WebP 化的安全回退，并向用户列出回退图片。

不得自动切换外部 Provider；原生能力可用时不得改调外部 Provider。每次上传前必须转换 WebP 并压缩。Slider、Hero 与文字叠加 Banner 的 PC/移动图片是独立任务，移动端禁止自动裁切桌面图；无独立移动素材时保留对应示例移动图。


## 原生生图优先

生图前先检测当前宿主模型是否具备原生图片生成能力：

- 宿主模型支持原生生图：直接由宿主模型生成，不要求配置 WaiMaoYa AI Provider API Key。
- 宿主模型不支持原生生图：再使用用户配置的 Provider（如 yunwu、duomiapi、豆包）及其 API Key。
- Provider 之间不自动切换；用户选择的 Provider 只在原生能力不可用时生效。
- CLI 只读取宿主显式注入的能力契约；检测到原生能力时输出结构化委托任务，不会改用其他 Provider。

Codex、Claude、Cursor、Gemini 等宿主遵循同一契约：通过 `WAI_MAO_YA_HOST_CAPABILITIES`、`AGENT_MODEL_CAPABILITIES` 或 `WAI_MAO_YA_NATIVE_IMAGE_SUPPORTED` 注入能力。禁止按 Agent 名称或模型名称猜测。


> 配置存于系统用户数据目录的 `waimaoya-shared/image-ai-config.json`，重启和 Skill 升级不丢失；可用 `WAI_MAO_YA_DATA_DIR` 覆盖。

## ⚠️ 铁律

**用户指定生图模型时，必须严格使用用户指定的 Provider，严禁自行切换为其他模型。**

- 即使用户指定的 Provider 在当前环境不可用（如 curl 拦截、网络不通），也必须先尝试，失败后向用户报告原因，由用户决定是否切换。
- 不允许以"默认是 xxx"、"xxx 更快"等理由擅自替换用户指定模型。
- 如果用户未指定模型，则使用系统默认 Provider（`config.js` 中 `defaultProvider`）。

**Provider 平等铁律：系统不自动优先任何外部 AI 生图模型。**

- 宿主模型支持原生生图时，直接使用宿主模型，不要求外部 API Key。
- 宿主模型不支持原生生图时，才使用用户配置的 yunwu、duomiapi 或豆包。
- 外部 Provider 之间不自动切换；用户配置的 Provider 作为兜底默认。
- 首次安装或重置后，需运行 config.js use <provider> 选择外部 Provider。

## 快速入口

```bash
# CLI 一键生成（单张）
node scripts/image-gen/generate.js "描述词" --size=1400x900 --type=banner --quality=80 --out=输出.webp

# CLI 批量生成
node scripts/image-gen/generate.js --batch=batch.json

# 配置管理
node scripts/image-gen/config.js                          # 查看配置
node scripts/image-gen/config.js use <provider>           # 选择默认 Provider
node scripts/image-gen/config.js set <provider> model <模型>
node scripts/image-gen/config.js set <provider> apiBase <API地址>
node scripts/image-gen/config.js setkey --provider=<provider> --key-file=<受限权限Key文件>
```

## 支持的 Provider

| Provider | 模型 | 模式 | 速度 | 默认 | 配置名（config.js）| 详细文档 |
|----------|------|------|------|------|---------------------|----------|
| `yunwu.ai gpt-image-2` | gpt-image-2 | 同步 | ~60-150s | — | `yunwu-gpt-image-2` | [yunwu-gpt-image-2.md](./image-gen/yunwu-gpt-image-2.md) |
| `duomiapi gpt-image-2` | gpt-image-2 | 异步 🔄 | ~60-200s | — | `gpt-image-2` | [duomiapi-gpt-image-2.md](./image-gen/duomiapi-gpt-image-2.md) |
| `豆包 doubao-seedream-5` | doubao-seedream-5-0-260128 | 同步 | ~20s | — | `doubao-seedream-5` | [doubao-seedream-5.md](./image-gen/doubao-seedream-5.md) |

> **配置名**：`config.js use/save` 用的 provider id。显示名是给人看的，配置名是给脚本用的。

## 多 Provider 架构

配置采用“发布包内不可变 Provider 目录 + 包外用户状态”架构。发布目录只存非敏感默认值：

```json
{
  "providers": {
    "gpt-image-2": { "model": "...", "apiBase": "...", "enabled": true },
    "doubao-seedream-5": { "model": "...", "apiBase": "...", "enabled": true }
  },
  "defaultProvider": "<用户选择>",
  "selectionMode": "manual"
}
```

- 每个 Provider 凭证独立存储在包外用户状态中，切换不丢失
- `apiBase` 仅存 scheme+hostname（如 `https://ark.cn-beijing.volces.com`）
- API 路径由 Provider 内部 `path` 字段管理（如 `/api/v3/images/generations`）
- `save` 只更新指定 Provider，`use` 切换默认 + 同步 legacy 快照

### 注册与切换

```bash
# 切换默认
node scripts/image-gen/config.js use yunwu-gpt-image-2
node scripts/image-gen/config.js use doubao-seedream-5

# Key 只允许 stdin、受限文件或环境变量，禁止放在命令行位置参数
node scripts/image-gen/config.js setkey --key-file=<受限权限Key文件>
```


## 常用电商尺寸

| 用途 | 尺寸 |
|------|------|
| 首页走马灯 | 1400×900 |
| 标准广告 | 1200×800 |
| 全宽 banner | 1920×1080 |
| 社交媒体 | 1080×1080 |
| 商品主图 | 1000×1000 |
| 手机端 | 800×1200 |

## 提示词自动增强

关键词自动补充：连衣裙/裙 → flowing dress / 沙滩 → beach scene / 促销 → sale promotion / 项链戒指 → 对应品类词。末尾自动追加 "no text, no logos, no watermarks"。

## 代码调用

```js
// 单张
const { genImage } = require('./scripts/image-gen/image-client');
const out = await genImage({
  prompt: '沙滩连衣裙', width: 1400, height: 900,
  type: 'banner', quality: 80,
  // apiBase/apiKey/model 可选（不传则读配置文件）
});

// 批量（分批并发，6张/批）
const { genImageBatch } = require('./scripts/image-gen/image-client');
const results = await genImageBatch([
  { prompt: '描述1', width: 1920, height: 900, out: 'a.webp' },
  { prompt: '描述2', width: 600, height: 600, out: 'b.webp' },
]);
// results: [{ job, path }, ...]

// 一次性全部发起（间隔 1s）⭐ 推荐 — 用于模版装修全部 AI 生图
const { genImageBatchStaggered } = require('./scripts/image-gen/image-client');
const results2 = await genImageBatchStaggered([...], { staggerMs: 1000 });
```

API 未配置时报错："图片 AI 缺少必要的配置: apiKey / apiBase"。

## 扩展新 Provider

1. 在 `scripts/image-gen/` 下新建 `<provider>.js`，实现：
   ```js
   // generate(apiBase, apiKey, prompt, width, height, quality?) → { buffer, size }
   // generateBatch(apiBase, apiKey, jobs, quality?) → [{ index, buffer?, error? }]
   module.exports = { generate, generateBatch };
   ```
2. 在 `image-client.js` 中 `require` 新文件，在 `detectProvider()` 中增加匹配。
3. 将非敏感默认值加入 `config/image-ai-config.json`；用户通过 `config.js use` 与 `config.js setkey` 选择并配置 Key。
4. 在 `docs/image-gen/` 下创建对应的 `.md` 文档。

## 故障排查

### curl returned empty response

1. **URL 路径重复** — `apiBase` 包含错误路径。修复：`config.js set <provider> apiBase https://host.example` 后检查 `node scripts/image-gen/config.js show`
2. **API Key 错误或过期** — 豆包 ARK key 以 `ark-` 开头，直接 curl 测试
3. **网络不通** — 沙箱限制出站，检查 `cmd /c curl -s https://target-host --connect-timeout 10`

### JSON parse failed

Node `https.request` 在沙箱环境不可用。引擎已改用纯 curl（`callViaCurl`），确认 `where curl` 可用。

### 豆包生图空图片

1. prompt > 300 汉字或 600 英文 → 缩短
2. size 不在有效范围 → 见 [doubao-seedream-5.md](./image-gen/doubao-seedream-5.md#size-参数详解)
3. PIL 未安装 → `python -c "from PIL import Image; print('OK')"`

### Provider 切换后 key 丢失

升级到 multi-provider 架构后不再存在此问题。如遇到，检查 `providers` 字段完整性。

### 调试命令

```bash
node scripts/image-gen/config.js                                    # 查看配置
node scripts/image-gen/generate.js "test" --size=1080x1080 -o t.webp  # 快速测试
node -e "var{genImage}=require('./scripts/image-gen/image-client');genImage({prompt:'test',width:1400,height:900,out:'t.webp'}).then(console.log).catch(e=>console.error(e.message))"
```

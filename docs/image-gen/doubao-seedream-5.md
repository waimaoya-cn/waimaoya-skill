# 豆包 Seedream 5.0 (火山引擎 ARK)

## 概述

- **Provider ID**: `doubao-seedream-5`
- **模型**: `doubao-seedream-5-0-260128` (Model ID)
- **Base URL**: `https://ark.cn-beijing.volces.com`
- **端点**: `POST /api/v3/images/generations`
- **认证**: API Key 鉴权（Bearer Token: `Authorization: Bearer <ARK_API_KEY>`）
- **获取 API Key**: [火山引擎控制台 → ARK → API Key](https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey)
- **模式**: 同步（直接返回结果，不需要轮询）
- **默认**: ❌（系统默认 gpt-image-2，需手动切换）

> 也可通过 **Endpoint ID** 调用模型，获得限流、计费类型（前付费/后付费）、运行状态查询、监控、安全等高级能力。[获取 Endpoint ID](https://www.volcengine.com/docs/82379/1099522)

## 模型能力简介

> 以 5.0-lite 为参考（5.0 不支持组图/流式输出）

### 生成组图（`sequential_image_generation: "auto"`）

组图 = 基于输入生成的一组内容关联的图片。

| 模式 | 输入 | 输出 |
|------|------|------|
| 多图生组图 | 2-14 张参考图 + 文本 | 一组关联图片（参考图+生成图 ≤ 15） |
| 单图生组图 | 1 张参考图 + 文本 | 最多 14 张组图 |
| 文生组图 | 纯文本 | 最多 15 张组图 |

### 生成单图（`sequential_image_generation: "disabled"`）

| 模式 | 输入 | 输出 |
|------|------|------|
| 多图生图 | 2-14 张参考图 + 文本 | 单张 |
| 单图生图 | 1 张参考图 + 文本 | 单张 |
| 文生图 | 纯文本 | 单张 |

## 快速测试

```bash
node scripts/image-gen/config.js use doubao-seedream-5
node scripts/image-gen/generate.js "test prompt" --size=1400x900 --out=test.webp
```

## API 请求示例

```bash
curl https://ark.cn-beijing.volces.com/api/v3/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -d '{
    "model": "doubao-seedream-5-0-260128",
    "prompt": "充满活力的特写编辑肖像，模特眼神犀利，头戴雕塑感帽子，色彩拼接丰富，眼部焦点锐利，景深较浅，具有Vogue杂志封面的美学风格，采用中画幅拍摄，工作室灯光效果强烈。",
    "size": "2K",
    "output_format": "png",
    "watermark": false
  }'
```

## 完整参数表 (Request Body)

| 参数 | 类型 | 必填 | 默认值 | 兼容性 | 说明 |
|------|------|------|--------|--------|------|
| `model` | string | ✅ | — | 全部 | Model ID，[开通模型](https://console.volcengine.com/ark/region:ark+cn-beijing/openManagement) 后[查询](https://www.volcengine.com/docs/82379/1330310) |
| `prompt` | string | ✅ | — | 全部 | 中英文支持。≤300 汉字或 ≤600 英文单词。过多会分散模型注意力。[提示词指南](https://www.volcengine.com/docs/82379/1829186) |
| `image` | string/array | — | — | lite/4.5/4.0 | 参考图：URL 或 Base64。5.0 仅单图，lite/4.5/4.0 最多 14 张。格式 `data:image/<fmt>;base64,<code>`（fmt 小写） |
| `size` | string | — | `2048x2048` | 全部 | 两种方式不可混用：① 关键词 `2K`/`3K`/`4K`；② 宽×高像素（见下方详解） |
| `sequential_image_generation` | string | — | `disabled` | lite/4.5/4.0 | 组图开关：`auto`（模型自主判断，可能返回多张）或 `disabled`（只生成一张）。**5.0 不支持** |
| `sequential_image_generation_options` | object | — | — | lite/4.5/4.0 | 组图配置，仅 `sequential_image_generation=auto` 生效。属性：`max_images` (int, 默认15, [1-15])。参考图数量+生成数量 ≤ 15 |
| `tools` | array[object] | — | — | lite only | 工具调用。目前支持 `{"type":"web_search"}` 联网搜索（提升时效性，增时延）。查询：`usage.tool_usage.web_search` |
| `stream` | boolean | — | `false` | lite/4.5/4.0 | 流式输出。`true` 即时返回每张图片结果（含组图）。**5.0 不支持** |
| `guidance_scale` | float | — | — | lite/4.5/4.0 | 文本权重 [1, 10]，越大越贴近 prompt。**5.0 不支持** |
| `output_format` | string | — | `jpeg` | lite only | `png` 或 `jpeg`。5.0/4.5/4.0 固定 jpeg |
| `response_format` | string | — | `url` | 全部 | `url`（下载链接，24h有效）；`b64_json`（Base64 JSON）。**引擎内部用 b64_json** |
| `watermark` | boolean | — | `true` | 全部 | `false` 无水印；`true` 右下角"AI生成"。**电商用推荐 `false`** |
| `optimize_prompt_options` | object | — | — | lite/4.5/4.0 | 提示词优化。属性：`mode` — `standard`（质量高，耗时）或 `fast`（速度快，质量一般，lite/4.5 暂不支持） |

## `size` 参数详解

两种方式，**不可混用**。各模型差异如下：

| 模型 | 关键词选项 | 方式2 总像素范围 | 方式2 宽高比 |
|------|-----------|-----------------|-------------|
| **5.0-lite** | `2K` `3K` `4K` | [3,686,400, 16,777,216] | [1/16, 16] |
| **4.5** | `2K` `4K` | [3,686,400, 16,777,216] | [1/16, 16] |
| **4.0** | `1K` `2K` `4K` | [921,600, 16,777,216] | [1/16, 16] |
| **5.0** | `2K` `3K` `4K` | [3,686,400, 16,777,216] | [1/16, 16] |

### 方式 2 有效/无效示例（5.0/5.0-lite/4.5）

| 示例 | 像素值 | 宽高比 | 结果 |
|------|--------|--------|------|
| `3750×1250` | 4,687,500 ✅ | 3 ✅ | 有效 |
| `1500×1500` | 2,250,000 ❌ (< 3,686,400) | 1 ✅ | 无效（像素不达标） |
| `6000×300` | 1,800,000 ❌ | 20 ❌ | 无效（两项均不达标） |

### 方式 2 有效/无效示例（4.0）

| 示例 | 像素值 | 宽高比 | 结果 |
|------|--------|--------|------|
| `1600×600` | 960,000 ✅ | 8/3 ✅ | 有效 |
| `800×800` | 640,000 ❌ (< 921,600) | 1 ✅ | 无效（像素不达标） |

### 推荐宽高像素值

**2K 级别（5.0-lite / 4.5 / 4.0）**：

| 宽高比 | 像素 |
|--------|------|
| 1:1 | 2048×2048 |
| 4:3 | 2304×1728 |
| 3:4 | 1728×2304 |
| 16:9 | 2848×1600 |
| 9:16 | 1600×2848 |
| 3:2 | 2496×1664 |
| 2:3 | 1664×2496 |
| 21:9 | 3136×1344 |

**3K 级别（仅 5.0-lite / 5.0）**：

| 宽高比 | 像素 |
|--------|------|
| 1:1 | 3072×3072 |
| 4:3 | 3456×2592 |
| 3:4 | 2592×3456 |
| 16:9 | 4096×2304 |
| 9:16 | 2304×4096 |
| 3:2 | 3744×2496 |
| 2:3 | 2496×3744 |
| 21:9 | 4704×2016 |

**4K 级别（5.0-lite / 5.0 / 4.5 / 4.0）**：

| 宽高比 | 像素 |
|--------|------|
| 1:1 | 4096×4096 |
| 4:3 | 4704×3520 |
| 3:4 | 3520×4704 |
| 16:9 | 5504×3040 |
| 9:16 | 3040×5504 |
| 3:2 | 4992×3328 |
| 2:3 | 3328×4992 |
| 21:9 | 6240×2656 |

## `image` 参考图说明

### 格式支持

| 模型 | 支持格式 |
|------|---------|
| **5.0** | jpeg、png |
| **5.0-lite / 4.5 / 4.0** | jpeg、png、webp、bmp、tiff、gif、heic、heif（新增） |

### 通用约束

| 约束 | 值 |
|------|-----|
| 宽高比范围 | [1/16, 16] |
| 最小尺寸 | 宽高 > 14 px |
| 最大文件 | 30 MB |
| 最大像素 | 6000×6000 = 36,000,000 px |
| 5.0 最多张数 | 1 张 |
| lite/4.5/4.0 最多张数 | 14 张 |

### Base64 格式

```
data:image/<格式>;base64,<base64编码>
```

- `<格式>` 必须**小写**：`png`、`jpeg`、`webp` 等
- 示例：`data:image/png;base64,iVBORw0KGgo…`

## 响应参数 (Response)

### 成功响应（非流式）

```json
{
  "model": "doubao-seedream-5-0-260128",
  "created": 1781226804,
  "data": [
    {
      "url": "https://...",        // response_format=url 时返回（24h有效）
      "b64_json": "/9j/4AAQ...",   // response_format=b64_json 时返回
      "size": "2048×2048"          // lite/4.5/4.0 返回实际像素
    }
  ],
  "usage": {
    "generated_images": 1,         // 成功生成张数（计费依据）
    "output_tokens": 16384,        // sum(宽×高)/256 取整
    "total_tokens": 16384,         // 同 output_tokens（不计输入token）
    "tool_usage": { "web_search": 0 }  // 联网搜索次数（仅开启时返回）
  }
}
```

### 组图场景说明

- 组图中某张生成失败时：
  - 审核不通过：继续生成下一张（不影响同请求其他图）
  - 服务异常（500）：**停止**后续生成

### 错误响应

```json
{
  "error": {
    "code": "InvalidParameter",
    "message": "..."
  }
}
```

- `data[i].error` — 单张图片生成失败（组图场景）
- 顶层 `error` — 整个请求失败
- 错误码参考：[火山引擎错误码文档](https://www.volcengine.com/docs/82379/1299023)

### Token 计费

- `output_tokens` = `sum(图片宽 × 图片高) / 256`，取整
- 仅按成功生成的图片数量计费
- 当前不计算输入 token，`total_tokens` = `output_tokens`

## 引擎内部实现

| 实现点 | 说明 |
|--------|------|
| 响应格式 | `response_format: "b64_json"` 获取原始 Base64 图片数据 |
| 后处理 | PIL (Python Pillow) `LANCZOS` 重采样 + 中心裁切 (`crop`) |
| 输出格式 | webp，`quality=80` |
| 水印 | 请求参数 `watermark: false`（无 AI 水印） |
| HTTP 调用 | Node 内置 http/https（`http-sync.js`），不依赖系统 curl，跨平台 |
| 路径管理 | Provider 内置 `path: "/api/v3/images/generations"`，`apiBase` 仅存 hostname |

## 与 GPT Image 2 对比

| 特性 | doubao-seedream-5 | gpt-image-2 |
|------|-------------------|-------------|
| 模式 | 同步（直接返回） | 异步（提交→轮询→下载） |
| 耗时 | ~20s | ~60-300s |
| size 格式 | `"2K"` 或 `"2560x1440"` | `"1024x1024"` |
| API 路径 | `/api/v3/images/generations` | `/v1/images/generations` |
| quality 参数 | 不支持 | low / medium / high |
| 最大尺寸 | 4096×4096 (4K) | 1024×1536 |
| 中文 prompt | 原生支持 | 建议英文 |
| watermark | 可控（推荐 false） | 无 |
| 参考图输入 | 支持 | 不支持 |
| 组图 | 5.0-lite/4.5/4.0 支持 | 不支持 |
| 流式输出 | 5.0-lite/4.5/4.0 支持 | 不支持 |
| 联网搜索 | 5.0-lite 支持 (web_search) | 不支持 |
| 提示词优化 | 5.0-lite/4.5/4.0 支持 | 不支持 |

## 注册

```bash
node scripts/image-gen/config.js use doubao-seedream-5
node scripts/image-gen/config.js setkey --provider=doubao-seedream-5 --key-file=<受限权限Key文件>
node scripts/image-gen/config.js use doubao-seedream-5
```

## 错误码参考

> 完整错误码见 [火山引擎官方文档](https://www.volcengine.com/docs/82379/1299023)

### 推理错误码（生图常用）

| HTTP | Code | Message | 含义 | 处理建议 |
|------|------|---------|------|----------|
| 400 | `MissingParameter` | missing required parameters | 缺少必要参数 | 检查 model/prompt 是否传入 |
| 400 | `InvalidParameter` | parameters not valid | 参数不合法 | 检查参数值（size/image 格式等） |
| 400 | `InvalidParameter.{{Param}}` | parameter {{Param}} is invalid | 指定参数值不合法 | 检查对应参数值 |
| 400 | `MissingParameter.{{Param}}` | parameter {{Param}} is missing | 缺少必要参数 | 补充缺失参数 |
| 400 | `SensitiveContentDetected` | input text may contain sensitive information | prompt 含敏感信息 | 更换 prompt 内容 |
| 400 | `SensitiveContentDetected.SevereViolation` | input text may contain severe violation | prompt 严重违规 | 更换 prompt |
| 400 | `InputTextSensitiveContentDetected` | input text may contain sensitive info | 输入文本违规 | 更换文本 |
| 400 | `InputImageSensitiveContentDetected` | input image may contain sensitive info | 参考图违规 | 更换参考图 |
| 400 | `OutputImageSensitiveContentDetected` | output image may contain sensitive info | 生成图片违规 | 更换 prompt |
| 400 | `InputTextSensitiveContentDetected.PolicyViolation` | input text may be related to copyright | prompt 涉及版权 | 更换 prompt |
| 400 | `InputImageSensitiveContentDetected.PolicyViolation` | input image may be related to copyright | 参考图涉及版权 | 更换参考图 |
| 400 | `InputTextRiskDetection` | ContentSecurityDetection input text violation | 风控检测输入文本违规 | 更换文本后重试 |
| 400 | `InputImageRiskDetection` | ContentSecurityDetection input image violation | 风控检测输入图片违规 | 更换参考图后重试 |
| 400 | `OutputTextRiskDetection` | ContentSecurityDetection output text violation | 风控检测输出文本违规 | 更换输入后重试 |
| 400 | `OutputImageRiskDetection` | ContentSecurityDetection output image violation | 风控检测输出图片违规 | 更换输入后重试 |
| 400 | `InvalidImageURL.EmptyURL` | Empty base64 image url | 参考图 URL 为空 | 检查 image 参数 |
| 400 | `InvalidImageURL.InvalidFormat` | Invalid base64 image url | Base64 格式错误 | 检查 `data:image/...;base64,...` |
| 401 | `AuthenticationError` | API key or AK/SK missing or invalid | API Key 校验失败 | 检查 API Key 是否正确/过期 |
| 403 | `OperationDenied.ServiceNotOpen` | model service unavailable | 模型服务未开通 | 前往[控制台开通模型](https://console.volcengine.com/ark/region:ark+cn-beijing/openManagement) |
| 403 | `OperationDenied.ServiceOverdue` | account balance overdue | 账户欠费 | [费用中心充值](https://console.volcengine.com/finance/fund/recharge) |
| 403 | `AccountOverdueError` | account has an overdue balance | 账户欠费（余额<0） | [费用中心充值](https://console.volcengine.com/finance/fund/recharge) |
| 403 | `AccessDenied` | you do not have access to the resource | 无访问权限 | 检查权限设置或联系管理员 |
| 404 | `InvalidEndpointOrModel.NotFound` | model or endpoint does not exist | 模型/推理接入点不存在 | 检查 model 名称，确认模型已开通 |
| 404 | `ModelNotOpen` | account has not activated the model | 未开通模型服务 | 前往控制台开通管理页开通 |
| 404 | `InvalidEndpointOrModel.ModelIDAccessDisabled` | accessing via Model ID not allowed | 不允许通过 Model ID 调用 | 使用 Endpoint ID 替代 |
| 429 | `RateLimitExceeded.EndpointRPMExceeded` | RPM limit exceeded | 每分钟请求数超限 | 降低并发，稍后重试 |
| 429 | `RateLimitExceeded.EndpointTPMExceeded` | TPM limit exceeded | 每分钟 Token 数超限 | 降低并发，稍后重试 |
| 429 | `ModelAccountIpmRateLimitExceeded` | IPM limit exceeded | 每分钟图片数超限（图生图限流） | 降低并发，稍后重试 |
| 429 | `QuotaExceeded` | free trial quota exhausted | 免费额度耗尽 | 开通付费模型服务 |
| 429 | `ServerOverloaded` | server overload, please retry later | 服务过载 | 稍后重试（长空闲后首次调用常见） |
| 429 | `RequestBurstTooFast` | request burst triggered system protection | 请求突增触发保护（doubao-seed-2.0+） | 放缓流量增长，逐步增加请求 |
| 429 | `SetLimitExceeded` | reached set inference limit | 达到安心体验模式限额 | 控制台修改限额或关闭安心体验 |
| 429 | `InflightBatchsizeExceeded` | inflight batchsize limit exceeded | 并发数超充值额度限制 | 充值解锁更大并发或降低并发 |
| 500 | `InternalServiceError` | unexpected internal error, retry later | 内部服务异常 | 稍后重试，非持续性错误 |

### 组图场景特殊说明

- **审核不通过**：组图中某张生成失败（审核不通过），**不影响同请求内其他图片**，继续生成下一张
- **服务异常 (500)**：组图中某张生成失败（服务异常），**停止后续生成**，不再继续下一张

### 限流相关

| 限流维度 | 错误码 | 说明 |
|----------|--------|------|
| 请求频率 | `RateLimitExceeded.EndpointRPMExceeded` | 每分钟请求次数 |
| Token 消耗 | `RateLimitExceeded.EndpointTPMExceeded` | 每分钟 Token 数 |
| 图片数量 | `ModelAccountIpmRateLimitExceeded` | 每分钟生成图片张数（IPM） |
| 并发数 | `InflightBatchsizeExceeded` | 当前充值金额对应的最大并发数 |
| 突发流量 | `RequestBurstTooFast` / `ServerOverloaded` | 流量突增保护 |
| 安心体验 | `SetLimitExceeded` | 控制台设置的最高消费限额 |

### 排查流程

```
403 → 欠费？→ 充值
    → 模型未开通？→ 控制台开通
    → 权限不足？→ 检查权限/Endpoint ID
400 → 参数错误 → 检查 model/prompt/size 格式
    → 内容审核 → 更换 prompt 或参考图
401 → API Key 错误 → 重新获取 API Key
404 → 模型不存在 → 检查模型名称/开通状态
429 → 限流 → 降低并发/充值/调整安心体验
500 → 服务异常 → 稍后重试
```

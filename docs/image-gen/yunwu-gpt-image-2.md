# yunwu.ai gpt-image-2

> DALL-E 3 兼容格式，同步生图。并发批处理（每批 6 张）或一次性全部发起（间隔 1s）。单次超时 150s，失败自动重试 2 次（共 3 次机会）。

## 快速测试

```bash
node scripts/image-gen/generate.js "测试描述" --size=1024x1024 --out=test.webp
```

## API 端点

```
POST https://yunwu.ai/v1/images/generations
Content-Type: application/json
Authorization: Bearer sk-YOUR_TOKEN
```

## 请求参数

| 参数 | 类型 | 说明 | 可选值 |
|------|------|------|--------|
| `model` | string | 模型名（支持路由后缀） | `gpt-image-2` / `gpt-image-2:floor` / `gpt-image-2:nitro` / `gpt-image-2:stable` |
| `prompt` | string | 描述词 | — |
| `n` | int | 生成张数 | 1 |
| `size` | string | 图片尺寸（见下表） | — |
| `quality` | string | 质量 | `low` / `medium` / `high` |
| `response_format` | string | 输出格式 | `jpeg` / `png` / `webp` |

## size 参数详解

| size | 比例 | 分辨率 |
|------|------|--------|
| `1024x1024` | 1:1 | 1K 正方形 |
| `1536x1024` | 3:2 | 1.5K 横图 |
| `1024x1536` | 2:3 | 1.5K 竖图 |
| `2048x2048` | 1:1 | 2K 正方形 |
| `2048x1152` | 16:9 | 2K 横图 |

### 智能 size 选择

skill 自动从可用尺寸中选择**覆盖目标尺寸的最小尺寸**：
- 目标 1400×900 → 选 `1536x1024`（横图，宽高都覆盖）
- 目标 800×1200 → 选 `1024x1536`（竖图，宽高都覆盖）
- 目标 1920×1080 → 选 `2048x1152`（宽高都覆盖）
- 目标 500×500 → 选 `1024x1024`（最小覆盖正方形）

生成后通过 PIL 智能裁切到精确目标尺寸（等比缩放→中心裁切）。

## 路由控制

模型名末尾追加 `:suffix` 控制路由策略：

| 后缀 | 含义 |
|------|------|
| `:floor` | 价格最低（默认） |
| `:nitro` | 速度最快 |
| `:stable` | 成功率最高 |

示例: `gpt-image-2:floor`

## 并发模式

### 模式 A：分批并发 `generateBatch()`
- 每批 6 个并发请求
- 串行批次：批1完成 → 批2 → ...
- 每个请求独立 curl 子进程，互不阻塞
- 总超时 150 秒（生成 + 下载）
- 每张失败自动重试 2 次（共 3 次机会）

### 模式 B：一次性全部发起 `generateStaggered()` ⭐ 推荐
- 所有图片一次性全部发起
- 每次 API 调用间隔 1 秒（防限流）
- 无需等待前一个完成即可发起下一个
- 全部在后台并发生成，统一等待结果
- 总超时 150 秒（生成 + 下载 + 60s buffer）
- 每张失败自动重试 2 次（共 3 次机会）

> `decorate-images.js` 默认使用模式 B。

## 错误处理

| 场景 | 行为 |
|------|------|
| API 返回 error | 记录错误消息，重试 2 次 |
| curl 空响应 | 重试 2 次 |
| 下载图片 < 100 字节 | 视为失败 |
| 3 次均失败 | 返回 `error`，放弃 |

## 代码调用

```js
const { genImage, genImageBatch, genImageBatchStaggered } = require('./scripts/image-gen/image-client');

// 单张
const path = await genImage({
  prompt: 'A beautiful seaside sunset',
  width: 1400, height: 900,
});

// 批量（分批并发，6张/批）
const results = await genImageBatch([
  { prompt: '描述1', width: 1920, height: 900, out: 'a.webp' },
  { prompt: '描述2', width: 1920, height: 900, out: 'b.webp' },
]);

// 一次性全部发起（间隔 1s）⭐ 推荐
const results2 = await genImageBatchStaggered([...], { staggerMs: 1000 });
  { prompt: '描述2', width: 600, height: 600, out: 'b.webp' },
]);
```

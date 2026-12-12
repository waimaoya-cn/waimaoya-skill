# GPT Image 2 (duomiapi 代理)

## 概述

- **Provider ID**: `gpt-image-2`
- **模型**: `gpt-image-2`
- **Base URL**: `https://duomiapi.com`
- **端点**: `POST /v1/images/generations`
- **认证**: Bearer Token（Header: `Authorization: Bearer <API_KEY>`）
- **模式**: **仅支持异步**（`?async=true`）
- **默认**: ✅ 系统默认 Provider

> 接口最终目标是兼容 OpenAI 格式的统一图像生成接口。目前暂仅支持异步，后续将支持同步生成。即将支持的模型包括 nano-banana 系列。

## 快速测试

```bash
node scripts/image-gen/config.js use gpt-image-2
node scripts/image-gen/generate.js "test prompt" --size=1400x900 --out=test.webp
```

## API 请求

### 一、创建任务（异步提交）

```
POST https://duomiapi.com/v1/images/generations?async=true
```

> **⚠️ 必须带 `?async=true`** — 当前仅支持异步模式。

```bash
curl --location 'https://duomiapi.com/v1/images/generations?async=true' \
  --header 'Authorization: Bearer YOUR_API_KEY' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "gpt-image-2",
    "prompt": "an island near sea, with seagulls, moon shining over the sea, light house, boats in the background, fish flying over the sea",
    "size": "16:9",
    "image": ["https://example.com/ref.png"]
  }'
```

#### 请求参数

| 参数 | 类型 | 必填 | 默认 | 说明 |
|------|------|------|------|------|
| `model` | string | ✅ | — | `gpt-image-2` |
| `prompt` | string | ✅ | — | 图片描述。最大 5000 字符 |
| `size` | string | — | `auto` | 尺寸规格（见下方详解） |
| `image` | string/array | — | — | 参考图 URL。单张 string，多张 array |
| `quality` | string | — | `medium` | `low` / `medium` / `high` |

#### 创建任务响应

```json
{
  "id": "6fa577ec-dadf-06cf-04fe-e231c5ee124c"
}
```

返回 `id` 即为任务 ID，用于后续轮询。

### 二、查询任务（轮询状态）

```
GET https://duomiapi.com/v1/tasks/{task_id}
```

```bash
curl --location 'https://duomiapi.com/v1/tasks/cc881d5f-a000-a097-f6b0-2a1050ed2d87' \
  --header 'Authorization: Bearer YOUR_API_KEY'
```

#### 查询响应

```json
{
  "id": "e8f3d384-d740-889b-139b-99d8171488c8",
  "state": "succeeded",
  "data": {
    "images": [
      {
        "url": "https://cdn3.dmiapi.com/attachments/video/aivideo/baa42d3e-9026-48d8-bbf1-2de4d5942ab6.png",
        "file_name": "output.png"
      }
    ],
    "description": ""
  },
  "progress": 100,
  "create_time": 1776827106,
  "update_time": 1776827415,
  "action": "generate"
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 任务 ID |
| `state` | string | `pending`（排队中）/ `running`（生成中）/ `succeeded`（成功）/ `error`（失败） |
| `data.images[]` | array | 生成成功时返回图片列表 |
| `data.images[].url` | string | 图片下载 URL |
| `data.images[].file_name` | string | 文件名（如 `output.png`） |
| `data.description` | string | 描述信息 |
| `progress` | integer | 进度 0-100 |
| `create_time` | integer | 创建时间 Unix 时间戳（秒） |
| `update_time` | integer | 更新时间 Unix 时间戳（秒） |
| `action` | string | 操作类型（`generate`） |

## `size` 参数详解

### 方式 1 — 预设尺寸

| 值 | 宽×高 | 方向 |
|----|-------|------|
| `1024x1024` | 1024×1024 | 正方形 |
| `1792x1024` | 1792×1024 | 横版 |
| `1024x1792` | 1024×1792 | 竖版 |
| `auto` | 模型自动决定 | 默认 |

### 方式 2 — 比例格式

`1:1` `3:2` `2:3` `16:9` `9:16` `1:2` `2:1` `4:3` `3:4` `5:4` `4:5`

### 方式 3 — 自定义宽×高

格式 `{width}x{height}`，需同时满足：

1. **宽高可被 16 整除**
2. **每条边范围**: `[16, 3840]`
3. **像素预算**: `655,360 ≤ width × height ≤ 8,294,400`

## 异步任务状态机

```
pending (排队中) → running (生成中) → succeeded (成功) / error (失败)
```

## 引擎内部实现

| 实现点 | 说明 |
|--------|------|
| 提交方式 | `POST /v1/images/generations?async=true` |
| 轮询方式 | `GET /v1/tasks/{task_id}` |
| 轮询间隔 | 10s |
| 超时时间 | 200s |
| 状态判定 | `state = "succeeded"` 且 `progress = 100` |
| 图片获取 | `data.images[0].url` 下载 → PIL (Python Pillow) 裁切 → webp 输出 |
| 批量优化 | 先全部提交 → 统一轮询所有任务 → 批量下载 |
| HTTP 调用 | Node 内置 http/https（`http-sync.js`），不依赖系统 curl，跨平台 |

## 批量生成策略

| 图片数 | 串行耗时 | 批量策略耗时 | 节省 |
|--------|---------|------------|------|
| 5 张 | ~500s | ~120s | 76% |
| 10 张 | ~1000s | ~120s | 88% |
| 20 张 | ~2000s | ~150s | 92% |

CLI 批量：

```bash
# batch.json
[{ "prompt": "描述1", "width": 1920, "height": 900, "out": "a.webp" },
 { "prompt": "描述2", "width": 600, "height": 600, "out": "b.webp" }]

node scripts/image-gen/generate.js --batch=batch.json
```

代码调用：

```js
const { genImageBatch } = require('./scripts/image-gen/image-client');
const results = await genImageBatch([
  { prompt: '描述1', width: 1920, height: 900, out: 'a.webp' },
  { prompt: '描述2', width: 600, height: 600, out: 'b.webp' },
]);
```

## 与豆包 Seedream 5.0 对比

| 特性 | gpt-image-2 | doubao-seedream-5 |
|------|-------------|-------------------|
| 模式 | 异步（提交→轮询→下载） | 同步（直接返回） |
| 耗时 | ~60-300s | ~20s |
| size 格式 | `"16:9"` 或 `"1024x1024"` | `"2K"` 或 `"2560x1440"` |
| 最大像素 | 8,294,400 | 16,777,216 (4K) |
| 最小像素 | 655,360 | 3,686,400 |
| 每条边范围 | [16, 3840] | —（由总像素+宽高比约束） |
| 整除要求 | 宽高可被 16 整除 | 无 |
| quality 参数 | low / medium / high | 不支持 |
| 参考图 | 支持（URL） | 支持（URL/Base64，最多14张） |
| 中文 prompt | 建议英文 | 原生支持 |

## 注册

```bash
node scripts/image-gen/config.js use gpt-image-2
node scripts/image-gen/config.js setkey --provider=gpt-image-2 --key-file=<受限权限Key文件>
node scripts/image-gen/config.js use gpt-image-2
```

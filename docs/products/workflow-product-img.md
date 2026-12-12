# 商品描述图片处理 Workflow

> 📌 子文档。从 [workflow-product-diy.md](./workflow-product-diy.md) 的 Step 5 拆分出来。
> 仅使用商品图片，不涉及 AI 生图。

## 流程图

```
下载产品图 → 本地计算尺寸 → 匹配目标卡位 → cropAndCompress → 填入 description_json
```

---

> 🚨 **IR #22**：`product/info` 返回的外部图片宽高为 `0×0`。必须先下载到本地，用图片文件头读取真实尺寸。

### 产品图片本地下载（IR #22）

```javascript
const { downloadSync } = require('../scripts/base/http-sync');
const fs = require('fs');
const path = require('path');

const productImgs = productInfo.data.images || [];
const localDir = 'temp/product-imgs';
fs.mkdirSync(localDir, { recursive: true });

const localProductImgs = [];
for (const img of productImgs) {
  const localPath = path.join(localDir, path.basename(new URL(img.src).pathname));
  if (!fs.existsSync(localPath)) {
    downloadSync(img.src, localPath);
  }
  const { width, height } = getImageSize(localPath); // webp/png/jpg 均支持
  localProductImgs.push({ ...img, localPath, realWidth: width, realHeight: height });
}
```

> 📌 `getImageSize()`：读取文件前 64KB 头部字节，解析 webp/png/jpg 格式标记获取宽高。

### 尺寸匹配规则

| 条件 | 判定 | 处理 |
|------|:--:|------|
| `picW < targetW` **或** `picH < targetH` | ❌ 太小 | 跳过 |
| `picW ≥ targetW` **且** `picH ≥ targetH`，面积比 ∈ [2, 6) | ✅ 合适 | 等比缩小 + 智能裁切 |
| `picW ≥ targetW` **且** `picH ≥ targetH`，面积比 ≥ 6 | ❌ 太大 | 跳过（细节损失过多） |
| `picW ≥ targetW` **且** `picH ≥ targetH`，面积比 < 2 | ✅ 接近 | 直接裁切 |

> 面积比 = `(picW × picH) / (targetW × targetH)`

### 匹配算法

> 🚨 **IR #27**：同卡片内图位不重复，图片充足时跨卡片也不重复。

```
1. 下载产品图片到本地 → 计算真实宽高
2. 统计总图位数 M，商品图数 N
3. 分配策略：
   N ≥ M → 每张图用一次，不重复
   N < M → 先每图用一次，再循环分配剩余位
4. 同卡片内检测重复 → 替换
5. 按目标面积降序排序 → 尺寸匹配
6. 条件: localW ≥ targetW AND localH ≥ targetH AND 面积比 ∈ [0, 6)
7. cropAndCompress → 标记已用
8. 无法匹配的图位 → 留空
```

### 图片微处理

商品图可用于装修卡位前，支持以下微处理：

| 处理 | 说明 |
|------|------|
| 等比缩放 | 缩小到覆盖目标尺寸的最小比例 |
| 智能裁切 | 边缘加权质心检测 → 以主体为中心裁切 |
| 小角度旋转 | ≤5° 矫正，不翻转 |
| 格式转换 | 输出 WebP |

```bash
# 裁切压缩
node -e "const {cropAndCompress}=require('./scripts/image-gen/image-client'); cropAndCompress('input.png', 'output.webp', 650, 650, 80)"
```

### 图片尺寸来源

| 来源 | 说明 |
|------|------|
| 预提取 Schemas | `docs/theme/schemas/{identity}/{type}.json` 中的 `recommended_image_size` |
| 回退默认值 | 800×600（schema 无尺寸时使用） |

常见尺寸速查：

| 卡片 type | 图片字段 | 尺寸 |
|-----------|---------|------|
| image-with-text | image / image_2 | 840×1120 |
| image-with-text-1 | item.image | 650×650 |
| image-with-text-2 | image / mb_image | 1920×1080 / 800×1200 |
| rich-text | image_1/2/3 | 150×120 |
| icon-box | iconbox.image | 200×200 |
| custom-content | image_card.image | 1920×1080 |

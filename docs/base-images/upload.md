> **装修/智能建站加工例外（v4.16）**：网站新使用图片须先按 [图片公共管线](../theme/workflow-img.md) 真正转换WebP并保真压缩/审核；需要加工的远程源先安全下载temp，再上传最终本地WebP。此时不能直接img_url传未检查的原图；其他不属于装修范围的上传仍按本文普通规则。

# 上传图片

> 路径：`POST /api/skill/base-image/upload`
> 上传图片，返回图片路径（`path`）及尺寸等信息，供商品、专辑、博客、装修等业务使用。
> **支持两种方式，二选一**：① 本地图片上传（base64）；② 在线图片 URL 直接上传（服务器下载并存储，更快）。
>
> 🚨 **铁律：URL 图片一律使用方式二（`img_url` 直传），禁止先下载到本地再 base64 上传**（下载→base64 非常慢）。
> 🚨 **铁律：禁止将 base64 通过对话上下文传递。** base64 字符串长（数千至上万字符），在对话中复制粘贴会被截断，导致上传残缺图片。**必须用 Node.js 一步法**：读文件 → 写 JSON → 上传，全程不经过对话。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `img_url` | string | 方式二 | 在线图片的完整 URL，如 `https://example.com/images/photo.jpg`。**URL 图片一律用此方式，不要先下载再 base64** |
| `image_base64encode` | string | 方式一 | 图片的 Base64 编码字符串。**注意**：不要带 `data:image/png;base64,` 前缀，只传纯 base64 字符串部分。支持的图片格式：`jpg`、`gif`、`png`、`webp`、`avif` |
| `image_name` | string | 方式一 | 图片名称，如 `test.jpg`、`6666.png`。需包含正确的文件扩展名。支持的图片格式：`jpg`、`gif`、`png`、`webp`、`avif` |
| `group_type` | string | 否 | 图片业务类型，可选值见下方枚举。不传或传入无效值时按 `product` 处理 |

> 若同时传 `img_url` 与 `image_base64encode`/`image_name`，以 `img_url` 为准（优先方式二）。

### group_type 枚举值

| 值 | 说明 |
|----|------|
| `product` | 产品图片（默认） |
| `category` | 分类图片（商品专辑图片） |
| `blog_article` | 博客文章图片 |
| `editor` | 编辑器图片 |
| `diy` | 装修图片（DIY 装修） |
| `common` | 通用图片 |
| `customer_upload` | 用户上传图片 |
| `file_upload` | 文件上传助手图片 |

## 请求示例

### 方式一：本地图片上传

```bash
curl --location --request POST '{your-site-url}/api/skill/base-image/upload' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "image_base64encode": "iVBORw0KGgo...（base64字符串，不含 data:image/png;base64, 前缀）",
    "image_name": "6666.png",
    "group_type": "product"
}'

# ⚠️ base64 过长（数千字符），禁止在命令行中直接拼接或通过对话复制粘贴（会被截断导致上传残缺）。
# 推荐 Node.js 一步法生成 temp/_upload.json（base64 直接写入文件，不经过对话），再使用 --data @temp/_upload.json 上传：
node -e "const fs=require('fs');const b=fs.readFileSync('path/to/image.png').toString('base64');fs.writeFileSync('temp/_upload.json',JSON.stringify({image_base64encode:b,image_name:'product.jpg',group_type:'product'}));console.log('OK')"
node scripts/proxy/api-call.js POST /api/skill/base-image/upload --data temp/_upload.json
```

### 方式二：在线图片 URL 上传

```bash
curl --location --request POST '{your-site-url}/api/skill/base-image/upload' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "img_url": "https://example.com/images/photo.jpg",
    "group_type": "product"
}'
```

> 推荐统一调用 `scripts/base/upload-image.js`：`uploadImage({src, groupType})`——`src` 为 URL 自动走方式二，为本地路径自动走方式一。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "name": "a5f51aa28b9c58e7f9b1943b584b0883.png",
        "path": "/product/15/image/2026/05/05/a5f51aa28b9c58e7f9b1943b584b0883.png",
        "width": 1200,
        "height": 468,
        "ratio": 2.56,
        "group_type": "product",
        "ext": "png",
        "size": 45727,
        "md5": "ec6b3c25bfb6282d0a4ec200db09f8f3",
        "year": "2026",
        "month": "05",
        "image_base_url": "__SITE_ATTACHMENT_BASE__"
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |

#### data 子字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 图片名称（服务端生成的文件名） |
| `path` | string | 图片存储路径 |
| `width` | int | 图片宽度（像素） |
| `height` | int | 图片高度（像素） |
| `ratio` | number | 宽高比 |
| `group_type` | string | 图片业务类型 |
| `ext` | string | 图片文件后缀 |
| `size` | int | 图片大小（字节） |
| `md5` | string | 图片 MD5 编码 |
| `year` | string | 年 |
| `month` | string | 月 |
| `image_base_url` | string | 图片访问的基础 URL，通过 `image_base_url` + `path` 即可得到图片的完整访问 URL |

## 注意

1. 两种方式二选一：本地图片用方式一（`image_base64encode`+`image_name`）；在线图片 URL 用方式二（`img_url`）
2. 🚨 **URL 图片一律方式二，禁止先下载到本地再通过方式一上传（这种方式非常慢）**；方式二原理是让服务器下载图片并上传存储，速度更快
3. 若同时传 `img_url` 与 `image_base64encode`/`image_name`，以 `img_url` 为准
4. `image_base64encode` 只传纯 base64 字符串，不要带 `data:image/png;base64,` 等前缀
5. `image_name` 需包含正确的文件扩展名（如 `.png`、`.jpg`）
6. `group_type` 不传或传入无效值时默认 `product`；传其他值必须从枚举中选择
7. 上传成功后，服务端会重新命名文件（返回的 `name` 可能与传入的 `image_name` 不同）
8. 完整的图片访问链接通过 `image_base_url` + `path` 拼接获得。例如：`__SITE_ATTACHMENT_BASE__` + `/product/15/image/2026/05/13/xxx.png`

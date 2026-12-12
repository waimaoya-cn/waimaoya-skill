# 文件上传助手-上传

> 路径：`POST /api/skill/addons-fileupload/upload`
> 上传文件（multipart/form-data 方式），上传后即可得到 URL 链接。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `files` | file | 是 | 要上传的文件（multipart/form-data 文件字段，字段名固定为 files） |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. 使用 `multipart/form-data` 方式上传，**只需传文件字段 `files`**，无需传其他参数；上传后的文件自动归入 `file_upload` 分组。
2. 上传后可通过 [文件上传助手-列表](./list.md) 接口查看文件，获取文件的 `path`（URL 链接）。如果文件值（path）不是 http 开头，那么可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 接口，获取返回值 `api_base_url`，拼接得到文件的完整 url。
3. 支持的文件格式：图片（gif、jpg、png、webp、ico）、文本类（doc、docx、xls、xlsx、csv、txt、pdf）、音频（mp3）、视频（MP4、mov）、压缩包（zip）。
4. 上传示例中的文件路径为本地文件路径示例，实际使用时替换为你要上传的文件路径。
5. 上传成功后，文件名会被系统重命名为哈希名（如 `0542033dc66fe5325d9ae09132fe0cde.txt`），以列表返回的 `name`/`path` 为准。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-fileupload/upload' \
--header 'skill-access-token: {your-skill-access-token}' \
--form 'files=@"<本地文件路径>"'
```

## 补充说明（实测/建议）
1. **files 一次仅上传一个文件（实测）**：一次提交多个文件只保存第一个，请逐个上传。
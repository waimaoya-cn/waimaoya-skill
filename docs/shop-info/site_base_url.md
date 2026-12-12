# 得到网站基础URL

> 路径：`GET /api/skill/base/get-site-base-url`
> 此接口用于获取站点的各类基础 URL 信息，包括附件 URL、后台页面 URL、API 地址和网站公开 URL。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "attachment_url": "https://cdn.your-domain.com",
        "base_url": "https://your-domain.com/apimanager666",
        "api_base_url": "https://your-domain.com/apimanager666/api",
        "public_url": "https://your-domain.com"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.attachment_url` | string | 图片/视频等附件文件的基础 URL。根据配置，对应文件可能存储在本地服务器或第三方存储 |
| `data.base_url` | string | 商家端后台页面的基础 URL |
| `data.api_base_url` | string | 商家端后台请求 API 的基础 URL |
| `data.public_url` | string | 网站对外 Web URL，对应系统根目录的 public 文件夹，也就是前台商城首页的 URL |

## 注意
1. 无请求参数。
2. 网站图片/视频/文件的完整 URL 通过 `attachment_url` + 文件路径拼接得到：
   - 如果文件路径以 `http` 开头，说明已经是完整的图片 URL，**不需要拼接**
   - 如果文件路径不是 `http` 开头，则需要 `attachment_url` + 文件相对路径
3. `attachment_url` 的值与 [获取店铺基本信息](./init.md) 返回的 `base_image_url` 字段值相同。
4. `attachment_url` 可能与 `public_url` 不同（如使用 CDN 或第三方存储时）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base/get-site-base-url' \
--header 'skill-access-token: {your-skill-access-token}'
```

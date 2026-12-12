# sitemap-获取详情

> 路径：`GET /api/skill/addons-sitemap/get-sitemap-info`
> 获取 sitemap 的生成状态和信息，检查是否已生成过 sitemap.xml 文件。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "is_exist": true,
        "sitemap_file": "sitemap.xml"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Object | 返回数据 |
| `data.is_exist` | Boolean | 是否存在 sitemap.xml 文件。`true` 已生成过，`false` 未生成过 |
| `data.sitemap_file` | string | sitemap 文件名称 |

## 注意
1. `sitemap_file` 为 sitemap 文件名，完整访问 URL = `public_url` + `/` + `sitemap_file`。
2. `public_url` 通过 [网站基础URL](../shop-info/site_base_url.md) 获取。
3. 例如 `public_url` 为 `https://your-domain.com`，sitemap 完整 URL 为 `https://your-domain.com/sitemap.xml`。
4. `is_exist=false` 时，可通过 [sitemap-生成](./generate.md) 触发 sitemap 生成任务。**🚨 智能建站流程禁止调用 generate**（系统自动生成 sitemap），仅校验后稍后重查。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-sitemap/get-sitemap-info' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

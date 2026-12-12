# sitemap-生成

> 路径：`GET /api/skill/addons-sitemap/generate`
> 发起 sitemap 生成任务。该 API 会创建一个后台 Task，实际的 sitemap 文件由 WaiMaoYa 系统的离线任务脚本执行生成。

## 请求参数

无请求参数。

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
| `code` | int | 状态码，`200` 表示 Task 创建成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Array | 空数组 |

## 注意
1. 调用该 API 仅创建后台 Task 任务，sitemap 文件的实际生成由 WaiMaoYa 系统的离线任务脚本执行，存在一定时间延迟。
2. 生成结果可通过 [sitemap-获取详情](./get-info.md) 查看 `is_exist` 状态确认是否生成成功。
3. 完整 sitemap URL = `public_url` + `/` + `sitemap_file`，`public_url` 通过 [网站基础URL](../shop-info/site_base_url.md) 获取。
4. 生成的 Task 为等待执行状态（status=1），实际生成由系统计划任务执行；默认每天凌晨 1 点左右自动生成一次。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-sitemap/generate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. 发起 sitemap 生成任务。⚠️ **该接口是 GET 方法**，调用后仅创建后台 Task，sitemap 文件由系统离线任务异步生成，存在时间延迟。
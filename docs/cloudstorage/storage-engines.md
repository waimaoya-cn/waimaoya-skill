# 云存储-存储引擎列表

> 路径：`GET /api/skill/addons-cloudstorage/get-storage-engines`
> 获取可用的存储引擎列表（local / ftp / aliyun / qiniu / tencent / amazon_s3），保存配置时 storage_engine 使用返回的 code。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "code": "local",
      "label": "本地存储"
    },
    {
      "code": "ftp",
      "label": "Ftp远程存储"
    },
    {
      "code": "aliyun",
      "label": "阿里云"
    },
    {
      "code": "qiniu",
      "label": "七牛云"
    },
    {
      "code": "tencent",
      "label": "腾讯云"
    },
    {
      "code": "amazon_s3",
      "label": "Amazon S3"
    }
  ],
  "message": "success"
}
```

## 返回字段
data 为数组，每个元素代表一个存储引擎：
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | string | 存储引擎代码（local / ftp / aliyun / qiniu / tencent / amazon_s3），保存配置时 storage_engine 使用该值 |
| `label` | string | 存储引擎显示名称（本地存储 / Ftp远程存储 / 阿里云 / 七牛云 / 腾讯云 / Amazon S3） |

## 注意
1. 该接口用于 [云存储-保存配置](./set.md) 中获取存储引擎下拉列表数据。
2. Amazon S3 是 S3 协议，符合 S3 API 标准的云存储都可以使用（如 Cloudflare R2），选择 amazon_s3 引擎即可。
3. 保存配置时，`storage_engine` 传递的是返回结果中的 `code` 字段值。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cloudstorage/get-storage-engines' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

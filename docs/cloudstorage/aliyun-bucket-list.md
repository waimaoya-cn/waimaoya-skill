# 云存储-阿里云BucketList

> 路径：`GET /api/skill/addons-cloudstorage/get-aliyun-bucket-list`
> 根据阿里云 AccessKey 获取账号下的 Bucket 列表，用于保存配置时选择阿里云 bucket。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `engine_name` | string | 是 | 存储引擎名称，固定传 aliyun |
| `access_key_id` | string | 是 | 阿里云 Access Key ID |
| `access_key_secret` | string | 是 | 阿里云 Access Key Secret |

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "bucketName": "your-bucket",
      "bucketPointName": "华东1（杭州）",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "美国(硅谷)",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "华北1（青岛）",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "德国(法兰克福)",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "中国香港",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "美国(硅谷)",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "华北1（青岛）",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "华南1（深圳）",
      "bucket": "your-bucket"
    },
    {
      "bucketName": "your-bucket",
      "bucketPointName": "华南1（深圳）",
      "bucket": "your-bucket"
    }
  ],
  "message": "success"
}
```

## 返回字段
data 为数组，每个元素代表一个阿里云 Bucket：
| 字段 | 类型 | 说明 |
|------|------|------|
| `bucketName` | string | Bucket 名称 |
| `bucketPointName` | string | Bucket 所在区域名称（如：华东1（杭州）、美国(硅谷)） |
| `bucket` | string | Bucket 完整值（格式：bucketName@区域，如 waimaoya@oss-cn-hangzhou），保存配置时使用该值 |

## 注意
1. 该接口用于 [云存储-保存配置](./set.md) 中获取阿里云 bucket 下拉列表数据。
2. 调用前需要先填写好阿里云 Access Key ID 和 Access Key Secret，作为参数传递过来，接口才能正确返回您账号下的 bucket 列表。
3. 保存配置时，`storage_aliyun_bucketName` 传递的是返回结果中的 `bucket` 字段值（包含区域后缀）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cloudstorage/get-aliyun-bucket-list?engine_name=aliyun&access_key_id=LTAI5t************WGgJ55&access_key_secret=sA61ZX******************0oeetQ' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

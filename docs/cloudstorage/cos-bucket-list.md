# 云存储-腾讯云BucketList

> 路径：`GET /api/skill/addons-cloudstorage/get-cos-bucket-list`
> 根据腾讯云 SecretKey 获取账号下的 Bucket 列表，用于保存配置时选择腾讯云 bucket。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `engine_name` | string | 是 | 存储引擎名称，固定传 tencent |
| `secret_id` | string | 是 | 腾讯云 Secret ID |
| `secret_key` | string | 是 | 腾讯云 Secret Key |

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "bucket": "your-bucket",
      "region": "ap-nanjing"
    },
    {
      "bucket": "your-bucket",
      "region": "eu-frankfurt"
    }
  ],
  "message": "success"
}
```

## 返回字段
data 为数组，每个元素代表一个腾讯云 Bucket：
| 字段 | 类型 | 说明 |
|------|------|------|
| `bucket` | string | Bucket 名称 |
| `region` | string | Bucket 所在区域（如：ap-nanjing 南京、eu-frankfurt 法兰克福） |

## 注意
1. 该接口用于 [云存储-保存配置](./set.md) 中获取腾讯云 bucket 下拉列表数据。
2. 调用前需要先填写好腾讯云 Secret ID 和 Secret Key，作为参数传递过来，接口才能正确返回您账号下的 bucket 列表。
3. 保存配置时，`storage_tencent_bucket` 传递的是返回结果中的 `bucket` 字段值。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cloudstorage/get-cos-bucket-list?engine_name=tencent&secret_id=AKIDaE************************BGJIDL&secret_key=AHND4v********************pMfoki' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

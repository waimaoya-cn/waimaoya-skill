# 云存储-获取配置

> 路径：`GET /api/skill/addons-cloudstorage/get`
> 获取当前云存储配置（存储方式、存储引擎、图片压缩比率，以及各存储引擎的配置信息）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "force_use_admin_config": "2",
    "is_manager_use_local": "1",
    "storage_type": "2",
    "engine": "aliyun",
    "image_press_rate": "9",
    "ftp": {
      "server": "your-ftp-host.example",
      "username": "YOUR_USERNAME",
      "password": "YOUR_PASSWORD",
      "port": "21",
      "dir": "f_storage",
      "domain": "https://www.xxx.com",
      "custom_middle_image_size": "399"
    },
    "aliyun": {
      "access_key_id": "YOUR_ACCESS_KEY_ID",
      "access_key_secret": "YOUR_ACCESS_KEY_SECRET",
      "endpoint": "your-region",
      "bucketName": "your-bucket",
      "https": "1"
    },
    "qiniu": {
      "access_key_id": "YOUR_ACCESS_KEY_ID",
      "access_key_secret": "YOUR_ACCESS_KEY_SECRET",
      "endpoint": "your-region",
      "bucketName": "your-bucket",
      "https": "1"
    },
    "tencent": {
      "secret_id": "YOUR_SECRET_ID",
      "secret_key": "YOUR_SECRET_KEY",
      "bucket": "your-bucket",
      "region": "ap-nanjing",
      "endpoint": "your-region",
      "https": "1"
    },
    "amazon_s3": {
      "access_key": "YOUR_ACCESS_KEY",
      "secret_key": "YOUR_SECRET_KEY",
      "region": "auto",
      "endpoint": "your-region",
      "bucket_name": "your-bucket",
      "is_custom_domain": "1",
      "custom_domain_str": "https://cdn.example.com",
      "custom_middle_image_size": ""
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `force_use_admin_config` | string | 是否强制使用管理后台配置，1代表是，2代表否 |
| `is_manager_use_local` | string | 是否使用本地存储，1代表是，2代表否 |
| `storage_type` | string | 存储方式，1托管存储，2独立存储 |
| `engine` | string | 当前使用的存储引擎（local / ftp / aliyun / qiniu / tencent / amazon_s3） |
| `image_press_rate` | string | 图片压缩比率 |
| `ftp` | object | FTP 远程存储配置 |
| `aliyun` | object | 阿里云存储配置 |
| `qiniu` | object | 七牛云存储配置 |
| `tencent` | object | 腾讯云存储配置 |
| `amazon_s3` | object | Amazon S3 存储配置 |
| `server` | string | FTP 服务器地址 |
| `username` | string | FTP 用户名 |
| `password` | string | FTP 密码 |
| `port` | string | FTP 端口 |
| `dir` | string | 文件夹路径 |
| `domain` | string | 访问域名 |
| `custom_middle_image_size` | string | 图片裁剪的宽度（单位 px） |
| `access_key_id` | string | 阿里云 Access Key ID |
| `access_key_secret` | string | 阿里云 Access Key Secret |
| `endpoint` | string | 阿里云 endpoint |
| `bucketName` | string | 阿里云 bucket |
| `https` | string | 是否 https，1代表是，2代表否 |
| `access_key_id` | string | 七牛云 Access Key |
| `access_key_secret` | string | 七牛云 Secret Key |
| `endpoint` | string | 七牛云 endpoint |
| `bucketName` | string | 七牛云 bucket |
| `https` | string | 是否 https，1代表是，2代表否 |
| `secret_id` | string | 腾讯云 Secret ID |
| `secret_key` | string | 腾讯云 Secret Key |
| `bucket` | string | 腾讯云 bucket |
| `region` | string | 存储区域 |
| `endpoint` | string | 腾讯云 endpoint |
| `https` | string | 是否 https，1代表是，2代表否 |
| `access_key` | string | Access Key |
| `secret_key` | string | Secret Key |
| `region` | string | 存储区域（Region），Amazon S3 填写如 us-east-2，CloudFlare R2 填写 auto |
| `endpoint` | string | endpoint，使用 Amazon S3 时为空，使用其他遵循 S3 协议的云存储时填写 |
| `bucket_name` | string | Bucket Name |
| `is_custom_domain` | string | 是否使用自定义域名，1是，2否 |
| `custom_domain_str` | string | 自定义域名 |
| `custom_middle_image_size` | string | 图片裁剪的宽度（单位 px） |

## 注意
1. `engine` 字段的值为存储引擎代码，对应关系可通过 [云存储-存储引擎列表](./storage-engines.md) 接口获取。
2. 该接口返回的是当前店铺的云存储配置信息，包含所有存储引擎的配置，但实际生效的只有 `engine` 指定的那个存储引擎对应的配置。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cloudstorage/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

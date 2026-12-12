# 云存储-保存配置

> 路径：`POST /api/skill/addons-cloudstorage/set`
> 保存云存储配置（存储方式、存储引擎、图片压缩比率，以及所选引擎的 AccessKey、Bucket 等配置）。

## 请求参数

### 存储方式

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_type` | string | 是 | 存储方式，1托管存储，2独立存储。托管存储指的是使用服务端后台的统一存储，不需要自己单独配置；独立存储指的是店铺单独进行配置存储。当 storage_type 为 1 的时候，下面的值都不需要配置 |

### 存储引擎与图片压缩比率

当 storage_type 为 1 的时候，下面的值都不需要配置；当 storage_type 为 2（独立存储）时，进行下面的配置：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_engine` | string | 是 | 当前的存储方式，通过 [云存储-存储引擎列表](./storage-engines.md) 接口，得到存储引擎的下拉条，进行选择值。当前的存储方式必须配置，譬如 storage_engine 值为 aliyun，那么 aliyun 存储部分必须配置 |
| `storage_image_press_rate` | string | 是 | 通过 [云存储-图片压缩比率](./image-press-rates.md) 接口，得到图片压缩的下拉条数据，进行选择值 |

### 阿里云存储部分

当 storage_type 为 1 的时候，下面的值都不需要配置；当 storage_type 为 2 且 storage_engine 值为 aliyun 时，下面的值需要配置：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_aliyun_access_key_id` | string | 是 | 阿里云 Access Key ID |
| `storage_aliyun_access_key_secret` | string | 是 | 阿里云 Access Key Secret |
| `storage_aliyun_endpoint` | string | 否 | 阿里云 endpoint |
| `storage_aliyun_bucketName` | string | 是 | 阿里云 bucket，通过 [云存储-阿里云BucketList](./aliyun-bucket-list.md) 获取。需要先将 storage_aliyun_access_key_id 和 storage_aliyun_access_key_secret 填写好，然后作为参数传递过来，得到阿里云 bucket 列表下拉条，然后进行选择值 |
| `storage_aliyun_https` | string | 是 | 是否 https，1代表是，2代表否 |

### 七牛云存储部分

当 storage_type 为 1 的时候，下面的值都不需要配置；当 storage_type 为 2 且 storage_engine 值为 qiniu 时，下面的值必填：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_qiniu_access_key_id` | string | 是 | 七牛云 Access Key |
| `storage_qiniu_access_key_secret` | string | 是 | 七牛云 Secret Key |
| `storage_qiniu_endpoint` | string | 是 | 七牛云 endpoint |
| `storage_qiniu_bucketName` | string | 是 | 七牛云 bucket |
| `storage_qiniu_https` | string | 是 | 是否 https，1代表是，2代表否 |

### 腾讯云存储部分

当 storage_type 为 1 的时候，下面的值都不需要配置；当 storage_type 为 2 且 storage_engine 值为 tencent 时，下面的值需要配置：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_tencent_secret_id` | string | 是 | 腾讯云 Secret ID |
| `storage_tencent_secret_key` | string | 是 | 腾讯云 Secret Key |
| `storage_tencent_bucket` | string | 是 | 腾讯云 bucket，通过 [云存储-腾讯云BucketList](./cos-bucket-list.md) 获取。需要先将 storage_tencent_secret_id 和 storage_tencent_secret_key 填写好，然后作为参数传递过来，得到腾讯云 bucket 列表下拉条，然后进行选择值 |
| `storage_tencent_endpoint` | string | 否 | 腾讯云 endpoint |
| `storage_tencent_https` | string | 是 | 是否 https，1代表是，2代表否 |
| `storage_tencent_region` | string | 是 | 存储区域 |

### Amazon S3 存储部分

符合 S3 标准的云存储都可以使用，譬如 Cloudflare R2。当 storage_type 为 1 的时候，下面的值都不需要配置；当 storage_type 为 2 且 storage_engine 值为 amazon_s3 时，下面的值需要配置：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_amazon_s3_access_key` | string | 是 | Access Key |
| `storage_amazon_s3_secret_key` | string | 是 | Secret Key |
| `storage_amazon_s3_region` | string | 是 | 存储区域，也就是 Region。如果您使用的是 Amazon S3，那么需要根据说明填写该值，譬如 us-east-2；如果您使用的是 CloudFlare R2，那么需要填写值 auto |
| `storage_amazon_s3_endpoint` | string | 否 | endpoint。如果您使用 Amazon S3，那么您不需要填写该选项；如果您使用其他的遵循 Amazon S3 API 规范的云存储（非常多的厂商都支持 S3 API，譬如 Wasabi），则需要填写该值。譬如 Cloudflare R2，填写的格式为：https://r2.cloudflarestorage.com/image |
| `storage_amazon_s3_bucket_name` | string | 是 | Bucket Name，即您创建的 bucket 名称。如果您要使用自定义域名，而且用的是 Amazon S3，那么该名称必须以您的域名命名，然后将您的域名按照 CNAME 的方式进行解析（譬如：1. 将命名 bucket 名称为 images.example.com；2. 域名解析：images.example.com CNAME images.example.com.s3.us-east-1.amazonaws.com）。如果您用的其他的云存储，譬如 Cloudflare R2，那么填写值即可，譬如：38495338111111ec6b1ac2c322222255 |
| `storage_amazon_s3_is_custom_domain` | string | 是 | 使用自定义域名，1是，2否。如果您选择是：如果使用的是 Amazon S3，那么您的 Bucket Name 必须按照说明命名，以及做 CNAME 解析，详细参看 Bucket Name 的备注信息，下面的自定义域名输入框不需要填写；如果您使用的是其他的云存储，那么下面的自定义域名输入框，您必须填写 |
| `storage_amazon_s3_custom_domain_str` | string | 否 | 自定义域名，storage_amazon_s3_is_custom_domain 值为 2 的时候必填。如果您使用的是 Amazon S3，那么您勾选使用自定义域名后，可以不填写该值，自定义域名将通过 bucket name 生成（当然，您也可以在这里填写自定义域名）；如果您使用其他的云存储（遵循 S3 协议的云存储），那么您必须填写自定义域名，格式为：https://image.domain.com |
| `storage_amazon_s3_custom_middle_image_size` | string | 否 | 图片裁剪的宽度，单位 px。默认不需要填写（系统默认 400 宽度），如果您业务确定需要自定义裁剪的图片的宽度，那么您可以在这里定义宽度。当您一旦自定义了宽度，并开始了上传图片，那么不要修改此宽度的值，否则专辑产品列表页面将出现找不到商品图片（因为图片是上传的时候提前裁剪好的，保存到 S3，更改宽度后，原来上传的图片将无法找到新宽度对应的图，您需要重新上传主图） |

### FTP 远程存储部分

当 storage_type 为 1 的时候，下面的值都不需要配置；当 storage_type 为 2 且 storage_engine 值为 ftp 时，下面的值需要配置：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `storage_ftp_server` | string | 是 | FTP server |
| `storage_ftp_username` | string | 是 | FTP username |
| `storage_ftp_password` | string | 是 | FTP password |
| `storage_ftp_dir` | string | 是 | 文件夹路径。文件夹路径需要以 / 开头，如果存放到 FTP 的根目录，则填写 / 即可 |
| `storage_ftp_domain` | string | 是 | 访问域名 |
| `storage_ftp_port` | string | 是 | 端口 |
| `storage_ftp_custom_middle_image_size` | string | 否 | 图片裁剪的宽度。默认不需要填写（系统默认 400 宽度），如果您业务确定需要自定义裁剪的图片的宽度，那么您可以在这里定义宽度。当您一旦自定义了宽度，并开始了上传图片，那么不要修改此宽度的值，否则专辑产品列表页面将出现找不到商品图片（因为图片是上传的时候提前裁剪好的，保存到 FTP，更改宽度后，原来上传的图片将无法找到新宽度对应的图，您需要重新上传主图） |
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
| `data` | array | 返回数据，保存成功后为空数组 |
| `message` | string | 提示信息 |

## 注意
1. **storage_type 为 1（托管存储）时**，所有存储引擎的配置参数都不需要传递，使用服务端后台的统一存储。
2. **storage_type 为 2（独立存储）时**，`storage_engine` 选择了哪个引擎，对应的引擎配置部分必须填写完整。注意：接口不校验必填字段，缺省提交时 `storage_image_press_rate` 会被设为默认值 10、其他未提交的引擎配置可能被清空，请完整提交所选引擎的全部配置。
3. 阿里云 bucket 和腾讯云 bucket 都需要先通过各自的 BucketList 接口获取下拉列表（前提是先把 AccessKey/Secret 填写好并作为参数传递），然后从中选择值。
4. Amazon S3 部分适用于所有符合 S3 协议的云存储（包括 Cloudflare R2），是否使用自定义域名、endpoint 是否填写，取决于您使用的是原生 Amazon S3 还是其他 S3 协议的云存储，详见各字段备注。
5. 图片裁剪宽度（custom_middle_image_size）一旦设置并开始上传图片后，不要修改，否则专辑产品列表页面将出现找不到商品图片的问题，需要重新上传主图。
6. **使用流程**：建议先调用 [云存储-获取配置](./get.md) 获取当前完整配置，在此基础上修改后再调用本接口保存（避免因缺省字段导致配置被重置）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-cloudstorage/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "storage_type": 2,
    "storage_engine": "tencent",
    "storage_image_press_rate": "9",
    "storage_aliyun_access_key_id": "LTAI5t************WGgJ55",
    "storage_aliyun_access_key_secret": "sA61ZX******************0oeetQ",
    "storage_aliyun_endpoint": "your-storage-endpoint",
    "storage_aliyun_bucketName": "waimaoya-download@oss-cn-shenzhen",
    "storage_aliyun_https": "1",
    "storage_qiniu_access_key_id": "XC9sBn****************************VZqnAD",
    "storage_qiniu_access_key_secret": "9iBfOZ****************************h3Ay7Q",
    "storage_qiniu_endpoint": "rep40765q.hn-bkt.clouddn.com",
    "storage_qiniu_bucketName": "waimaoya",
    "storage_qiniu_https": "1",
    "storage_tencent_bucket": "waimaoya-1314087434",
    "storage_tencent_endpoint": "",
    "storage_tencent_https": "1",
    "storage_tencent_region": "ap-nanjing",
    "storage_tencent_secret_id": "AKIDaE************************BGJIDL",
    "storage_tencent_secret_key": "AHND4v********************pMfoki",
    "storage_amazon_s3_access_key": "f36824********************fd04c1",
    "storage_amazon_s3_custom_domain_str": "https://cdn.example.com",
    "storage_amazon_s3_region": "auto",
    "storage_amazon_s3_secret_key": "2f5938****************************************************da60ee",
    "storage_amazon_s3_endpoint": "https://r2.cloudflarestorage.com/reliaindustries",
    "storage_amazon_s3_bucket_name": "77fd9076a9b2f12953640f54c3dea825",
    "storage_amazon_s3_is_custom_domain": "1",
    "storage_amazon_s3_custom_middle_image_size": "",
    "storage_ftp_server": "8.218.38.91",
    "storage_ftp_username": "waimaoya_com",
    "storage_ftp_password": "kxCb4J****K2h4er",
    "storage_ftp_dir": "f_storage",
    "storage_ftp_domain": "https://www.xxx.com",
    "storage_ftp_port": "21",
    "storage_ftp_custom_middle_image_size": "399"
}'
```

## 补充说明（实测/建议）
1. **使用流程**：建议先调用 [云存储-获取配置](./get.md) 获取当前完整配置，在此基础上修改后再调用本接口保存（避免因缺省字段导致配置被重置）。
2. > ⚠️ storage_type=1 时引擎字段全部不用配置；=2 时按 storage_engine 配置对应引擎字段。

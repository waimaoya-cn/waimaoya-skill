# amazon

> 分类：ops ｜ 关键词：amazon、Amazon、S3、Access、Key申请

## Amazon S3 Access Key申请

### 说明

> Amazon S3 云存储。

### 创建存储桶Bucket

1.登录amazon s3: [登录amazon 账户](https://portal.aws.amazon.com/billing/signup?p=pm&c=s3&z=1#/start/email) ， 如果没有请自行注册账户

2.登录后，访问s3（可以在顶部搜索部分，搜索：s3），创建存储桶

3.填写编辑信息

注意：如果您要使用您的自定义域名访问存储桶，那么您的存储桶名称必须是您的域名（假设您的域名是`images.example.com`）
- 1.将命名bucket 名称为：images.example.com
- 2.cname 的方式进行域名解析。 `images.example.com` CNAME `images.example.com.s3.us-east-1.amazonaws.com` (将 us-east-1 替换成您自己的region)

…（完整内容见源文档）


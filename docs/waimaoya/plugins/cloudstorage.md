# 云图片存储（cloudstorage）

> 分类：plugin ｜ 关键词：云图片存储、阿里云、七牛云等OSS存储图片、云存储配置、批量同步、S3图片缩略图

> 店铺类型：B2C / B2B ｜ 类型：功能增强 ｜ addons_type=1

## 功能简介

阿里云，七牛云等OSS存储图片

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/cloudstorage/setting` | 云存储配置 |
| `/addons/cloudstorage/task` | 批量同步 |
| `/addons/cloudstorage/resize` | S3图片缩略图 |

## 操作步骤

### 说明

> waimaoya 图片，可以本地存储，也可以使用第三方的云存储

### 图片存储

对于商家端的图片，包括商品图片，专辑图片，以及编辑器里面的图片，有三种存储方式

- 本地存储：图片存储在本地服务器
- ftp远程存储
- 阿里云：图片存储在阿里云
- 七牛云：图片存储在七牛云
- 腾讯云：图片存储在腾讯云
- Amazon S3：图片存储在Amazon S3 (注意：只要是符合S3 Api标准的云储存，都可以使用，cloudflare就是使用的s3存储协议，我们强烈推荐使用cloudflare的R2存储)
- Cloudflare R2：**强烈推荐！！！！使用cloudflare的R2存储**，R2也是支持s3存储协议，详细参看：[云存储-使用cloudflare R2](../misc/cloudflare.md)

注意：阿里云和七牛云都有海外节点，您根据自己的服务器位置，选择相应的海外节点

1.Access Key申请：
- [阿里云 Access Key申请](../ops/aliyun.md)
- [七牛云 Access Key申请](../ops/qiniu.md)
- [Amazon S3 Access Key申请](../ops/amazon.md)

2.**强烈推荐！！！！使用cloudflare的R2存储**，R2也是支持s3存储协议，详细参看：[云存储-使用cloudflare R2](../misc/cloudflare.md)
- 注意，使用R2之前，您需要先配置cloudflare，详细参看：[【最佳实践】-CloudFlare-【最佳实践】](../misc/cloudflare.md)
- cloudflare是跨境必备，配置完成后，最后配置R2存储

### 批量同步

您可以从某个存储源，将图片批量同步到另外一个存储源。（同步前，需要配置好信息，确保可用，否则将同步失败）

select下拉条选择后，点击`创建批量任务`按钮即可，然后，您可以点击`task管理` 按钮，查看同步任务的执行情况

### 关于amazon s3

s3是一个云存储协议，遵循这个协议的，都可以使用s3，譬如：cloudflare r2, 下面以amazon s3，以及其他遵循amazon s3的云存储协议，填写的例子

1.amazon s3填写值的例子（非自定义域名）：
- AccessKey：`AKIA2M********25K7OB`
- SecretKey：`UvvC26****************************flwXzQ`
- 存储区域（Region）：`us-east-2`
- Endpoint：`（空）`
- Bucket Name：`waimaoya`
- 使用自定义域名：`否`
- 自定义域名：`（空）`
- 图片裁剪的宽度：`（空）`

2.amazon s3填写值的例子（自定义域名）：
- AccessKey：`AKIA2M********25K7OB`
- SecretKey：`UvvC26****************************flwXzQ`
- 存储区域（Region）：`us-east-2`
- Endpoint：`（空）`
- Bucket Name：`images.example.com`
- 使用自定义域名：`是`
- 自定义域名：`（空）`
- 图片裁剪的宽度：`（空）`

3.cloudflare R2存储
- AccessKey：`AKIA2M********25K7OB`
- SecretKey：`UvvC26****************************flwXzQ`
- 存储区域（Region）：`auto`
- Endpoint：`https://r2.cloudflarestorage.com/image`
- Bucket Name：`38495338111111ec6b1ac2c33333355`
- 使用自定义域名：`是`
- 自定义域名：`https://your-store.example`
- 图片裁剪的宽度：`（空）`

**强烈推荐！！！！使用cloudflare的R2存储**，R2也是支持s3存储协议，详细参看：[云存储-使用cloudflare R2](../misc/cloudflare.md)
- 注意，使用R2之前，您需要先配置cloudflare，详细参看：[【最佳实践】-CloudFlare-【最佳实践】](../misc/cloudflare.md)
- cloudflare是跨境必备，配置完成后，最后配置R2存储

4.关于ftp

ftp的方式是自己搭建图片服务器，用户上传图片，通过ftp上传到远程图片服务器，然后指定一个图片域名，通过这个图片域名访问图片的逻辑


## 常见问题

- 注意：只要是符合S3 Api标准的云储存，都可以使用，cloudflare就是使用的s3存储协议，我们强烈推荐使用cloudflare的R2存储)
- 注意：阿里云和七牛云都有海外节点，您根据自己的服务器位置，选择相应的海外节点
- 注意，使用R2之前，您需要先配置cloudflare，详细参看：[【最佳实践】-CloudFlare-【最佳实践】](../misc/cloudflare.md)
- 问图片的逻辑

## 相关功能

- [云存储-使用cloudflare R2](../misc/cloudflare.md) — cf saas模式，添加域名报错：A CNAME record with that host already exists.
- [阿里云 Access Key申请](../ops/aliyun.md) — 阿里云短信配置
- [七牛云 Access Key申请](../ops/qiniu.md) — 七牛云 Access Key申请
- [Amazon S3 Access Key申请](../ops/amazon.md) — Amazon S3 Access Key申请


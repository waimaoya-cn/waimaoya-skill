# 云存储 (CloudStorage)

> 子文档目录：`docs/cloudstorage/`。
> 插件：Addons Cloudstorage — 图片/视频/PDF 等文件存储（本地或第三方云存储）。

## 概念

存储对象：商家端图片（商品/专辑/编辑器）、视频等文件。支持存储方式：本地 / FTP / 阿里云 / 七牛云 / 腾讯云 / Amazon S3 / **Cloudflare R2（强烈推荐，S3 协议，10G 免费）**。

**storage_type**：`1` 托管存储（服务端统一，无需配置）；`2` 独立存储（按 storage_engine 配置对应引擎）。

## 使用流程

```
get（当前配置）→ storage-engines（引擎）→ image-press-rates（压缩比率）
  → 阿里/腾讯云 BucketList（拿 bucket）→ set 保存
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-cloudstorage/get` | GET | [get](./cloudstorage/get.md) |
| 保存配置 | `/api/skill/addons-cloudstorage/set` | POST | [set](./cloudstorage/set.md) |
| 阿里云 BucketList | `/api/skill/addons-cloudstorage/get-aliyun-bucket-list` | GET | [aliyun-bucket-list](./cloudstorage/aliyun-bucket-list.md) |
| 腾讯云 BucketList | `/api/skill/addons-cloudstorage/get-cos-bucket-list` | GET | [cos-bucket-list](./cloudstorage/cos-bucket-list.md) |
| 存储引擎列表 | `/api/skill/addons-cloudstorage/get-storage-engines` | GET | [storage-engines](./cloudstorage/storage-engines.md) |
| 图片压缩比率 | `/api/skill/addons-cloudstorage/get-image-press-rates` | GET | [image-press-rates](./cloudstorage/image-press-rates.md) |

## 注意事项

1. 🔴 storage_type=1 时引擎字段全免；=2 时按 storage_engine 配置对应引擎字段（bucket 先通过 BucketList 接口获取）。
2. S3 协议云存储（Amazon S3 / Cloudflare R2）配置：AccessKey/SecretKey/Region/Endpoint/BucketName/自定义域名。
2. ⚠️ **get→set 字段名不同**：get 返回 `engine`/`image_press_rate`/各引擎对象（aliyun/qiniu 等），set 用 `storage_engine`/`storage_image_press_rate`/`storage_aliyun_*` 等前缀字段——不能直接拷贝 get 结果，需改名展开（实测确认）。
3. 批量同步功能：从某存储源批量同步到另一存储源（需先配置好，通过 task 管理查看进度）。
4. 图片压缩比率仅独立存储（storage_type=2）时配置。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

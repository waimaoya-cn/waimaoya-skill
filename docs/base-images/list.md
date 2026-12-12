# 图片-列表

> 路径：`GET /api/skill/base-image/get-image-list`

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 第几页，不填写则默认第 1 页 |
| `pageSize` | int | 否 | 每页的数据个数，不填写则使用系统默认值 |
| `group_type` | string | 否 | 图片分组，用于筛选指定类型的图片。可选值见下方枚举 |
| `begin_at` | string | 否 | 图片创建时间-区间过滤-开始时间，格式如 `2025-05-01` |
| `end_at` | string | 否 | 图片创建时间-区间过滤-结束时间，格式如 `2026-05-29` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "upload_img_max_size": 40960,
        "upload_img_allow_types": [
            "image/gif",
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/avif"
        ],
        "list": [
            {
                "id": 49846,
                "name": "a5f51aa28b9c58e7f9b1943b584b0883.png",
                "path": "/product/15/image/2026/05/05/a5f51aa28b9c58e7f9b1943b584b0883.png",
                "group_type": "product",
                "shop_id": 15,
                "width": 1200,
                "height": 468,
                "ratio": "2.56"
            }
        ],
        "total": 3353,
        "pageSize": 10,
        "totalPage": 336
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |
| `upload_img_max_size` | int | 配置值：上传图片的最大尺寸（KB） |
| `upload_img_allow_types` | array | 配置值：支持的上传图片 MIME 类型 |
| `list` | array | 图片列表 |
| `total` | int | 所有数据的总行数 |
| `pageSize` | int | 每页的数据个数 |
| `totalPage` | int | 总页数 |
| `id` | int | 图片 ID |
| `name` | string | 图片名称（服务端存储的文件名） |
| `path` | string | 图片存储路径 |
| `group_type` | string | 图片分组 |
| `shop_id` | int | 店铺 ID |
| `width` | int | 图片宽度（像素） |
| `height` | int | 图片高度（像素） |
| `ratio` | string | 图片宽高比，即 `width / height` 的计算值 |

## 附加表格（枚举/配置）

| 值 | 说明 |
|----|------|
| `product` | 商品图片 |
| `category` | 商品专辑图片 |
| `editor` | 编辑器里面的图片 |
| `diy` | 装修图片（DIY 装修） |
| `common` | 通用图片 |

## 注意
1. `pageNum`、`pageSize`、`group_type`、`begin_at`、`end_at` 均为选填参数
2. `begin_at` 和 `end_at` 需同时提交才生效；单独提交其中一个时时间过滤不生效（返回全部图片）
3. `group_type` 建议从枚举值中选择（`product`/`category`/`blog_article`/`editor`/`diy`/`common`/`customer_upload`/`file_upload`）；按实际存储的分组值过滤，历史数据中的分组也可直接按这些值过滤
4. `upload_img_max_size` 和 `upload_img_allow_types` 为系统配置值，当前返回的是站点允许的上传限制

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base-image/get-image-list?pageNum=1&pageSize=10&group_type=product&begin_at=2025-05-01&end_at=2026-05-29' \
--header 'skill-access-token: {your-skill-access-token}'
```

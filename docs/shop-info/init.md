# 获取店铺基本信息

> 路径：`GET /api/skill/base/init`
> 获取店铺基本信息（店铺 ID、类型、主题、插件列表等），可用于 API 调用前的店铺信息初始化。

## 请求参数

无需传参。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "shop_logo": {
            "logo": "/common/15/image/2023/04/27/bdbd90a626b3ca383a047013d81da85d.png",
            "default_admin_logo": "",
            "default_logo": "/system/logo.png"
        },
        "shop_name": "fec测试店铺-frist",
        "shop_type": 10,
        "shop_theme_identity": "new_default_theme",
        "manager_name": "waimaoya0327155",
        "base_image_url": "__SITE_ATTACHMENT_BASE__",
        "addons": [
            "shopify",
            "notice",
            "tracking",
            "currency",
            "language",
            "blog"
        ]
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
| `shop_id` | int | 店铺 ID |
| `shop_logo` | object | 店铺 logo 信息 |
| `shop_logo.logo` | string | 店铺 logo 图片路径 |
| `shop_logo.default_admin_logo` | string | 后台默认 logo |
| `shop_logo.default_logo` | string | 系统默认 logo |
| `shop_name` | string | 店铺名称 |
| `shop_type` | int | 店铺类型。`10` = B2C 类型店铺，`20` = B2B 类型店铺 |
| `shop_theme_identity` | string | 店铺当前的模板 identity |
| `manager_name` | string | 网站名称，用于邮件等处展示给顾客看的品牌名称 |
| `base_image_url` | string | 图片,视频等，基础 URL，用于拼接图片或者视频等，得到完整访问链接 |
| `addons` | array | 店铺前台（WAP）已启用的插件列表，每个子项为插件的唯一标识符 |

## 注意
1. 无需传参，直接 GET 即可
2. 通过 `shop_type` 可判断店铺是 B2C（`10`）还是 B2B（`20`）
3. `base_image_url` 与图片上传接口返回的一致，用于拼接图片完整 URL
4. `addons` 列出的是店铺前台已启用的插件标识符，可用于判断特定功能是否可用（未启用的插件不会出现在列表中）

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base/init' \
--header 'skill-access-token: {your-skill-access-token}'
```

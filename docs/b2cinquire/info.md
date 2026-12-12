# B2C商品询盘-详细

> 路径：`GET /api/skill/addons-b2cinquire/info`
> 获取指定询盘的详细信息，包括询盘内容、关联商品信息和客户浏览器环境数据。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 询盘记录 ID，通过 [B2C商品询盘-列表](./list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "info": {
            "id": 83,
            "shop_id": 15,
            "status": 1,
            "customer_id": 558,
            "product_ids": ["7077"],
            "name": "Terry zhao",
            "email": "customer@example.com",
            "phone": "8632132",
            "message": "333333333333333333333",
            "remark": "",
            "created_at": "2026-07-09 17:19:52",
            "updated_at": "2026-07-09 17:19:52",
            "is_deleted": 2,
            "deleted_at": 0,
            "products": [
                {
                    "id": 7077,
                    "handle": "cotton-shirt-wholesale-from-china-factory",
                    "title": "Cotton Shirt Wholesale from China Factory",
                    "image": {
                        "id": 41065,
                        "src": "/product/15/image/2026/06/16/xxx.jpg",
                        "width": 1200,
                        "height": 1600
                    }
                }
            ]
        },
        "client_details": {
            "browser_ip": "119.166.179.91",
            "browser_lang": "en-US",
            "browser_height": "945",
            "browser_width": "1905",
            "user_agent": "Chrome",
            "referring_site": "https://your-domain.com/apimanager666/products/list",
            "fist_loading_url": "https://your-domain.com/products/cotton-shirt",
            "country_code": "",
            "region_code": "",
            "city": "",
            "country_name": {
                "name": "",
                "cn_name": ""
            }
        }
    },
    "message": "success"
}
```

## 返回字段

### 询盘信息（`data.info`）

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.info.id` | int | 询盘记录 ID |
| `data.info.shop_id` | int | 店铺 ID |
| `data.info.status` | int | 处理状态：`1` 未处理，`2` 已处理 |
| `data.info.customer_id` | int | 顾客 ID |
| `data.info.product_ids` | array | 询盘商品 ID 列表 |
| `data.info.name` | string | 顾客姓名 |
| `data.info.email` | string | 顾客邮箱 |
| `data.info.phone` | string | 顾客电话 |
| `data.info.message` | string | 顾客留言信息 |
| `data.info.remark` | string | 商家后台备注信息 |
| `data.info.products` | array | 关联商品详情列表 |
| `data.info.products[].id` | int | 商品 ID |
| `data.info.products[].title` | string | 商品标题 |
| `data.info.products[].handle` | string | 商品 URL handle |
| `data.info.products[].image` | object | 商品主图信息 |
| `data.info.is_deleted` | int | 软删除标记：`1` 已软删除，`2` 未删除 |
| `data.info.created_at` | string | 创建时间 |
| `data.info.updated_at` | string | 更新时间 |
| `data.info.deleted_at` | int | 软删除时间戳（0 表示未删除） |

### 客户环境信息（`data.client_details`）

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.client_details.id` | int | 客户环境信息记录 ID |
| `data.client_details.inquiry_id` | int | 询盘记录 ID |
| `data.client_details.shop_id` | int | 店铺 ID |
| `data.client_details.created_at` | string | 创建时间 |
| `data.client_details.updated_at` | string | 更新时间 |
| `data.client_details.browser_ip` | string | 客户浏览器 IP 地址 |
| `data.client_details.browser_lang` | string | 客户浏览器语言，如 `en-US` |
| `data.client_details.browser_height` | string | 客户浏览器窗口高度 |
| `data.client_details.browser_width` | string | 客户浏览器窗口宽度 |
| `data.client_details.user_agent` | string | 客户浏览器 User Agent |
| `data.client_details.referring_site` | string | 来源页面 URL |
| `data.client_details.fist_loading_url` | string | 客户首次加载的页面 URL |
| `data.client_details.country_code` | string | 国家简码 |
| `data.client_details.region_code` | string | 地区代码 |
| `data.client_details.region_name` | string | 地区名称 |
| `data.client_details.city` | string | 城市 |
| `data.client_details.timezone` | string | 时区 |
| `data.client_details.longitude` | string | 经度 |
| `data.client_details.latitude` | string | 纬度 |
| `data.client_details.client_type` | int | 客户端类型 |
| `data.client_details.country_name.name` | string | 国家名称 |
| `data.client_details.country_name.cn_name` | string | 国家中文名称 |

## 注意

无特殊注意事项。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-b2cinquire/info?id=83' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

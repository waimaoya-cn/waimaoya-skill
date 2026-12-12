# B2B询盘-详细

> 路径：`GET /api/skill/shopb2b/info`

## 用途

获取单条询盘详情，含询盘基础字段、关联商品数据、顾客浏览器/地域等来源信息。

## 请求参数（GET Query）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 询盘记录 ID（从 [列表](./list.md) 获取） |

## 请求示例

```bash
node scripts/proxy/api-call.js GET "/api/skill/shopb2b/info?id=216"
```

## 响应示例

```json
{
  "code": 200,
  "data": {
    "info": {
      "id": 216,
      "shop_id": 346,
      "status": 1,
      "customer_id": 592,
      "product_ids": ["6984"],
      "name": "Terry zhao",
      "email": "customer@example.com",
      "phone": "8632132",
      "message": "5464565",
      "remark": "",
      "created_at": "2026-07-02 12:25:13",
      "updated_at": "2026-07-02 12:25:13",
      "is_deleted": 2,
      "deleted_at": 0,
      "products": [
        {
          "id": 6984,
          "shop_id": 346,
          "handle": "denim-bag-with-fringing-2jgj12k0",
          "title": "Denim bag with fringing",
          "type": 2,
          "status": 1,
          "qty": 999,
          "image": {
            "id": 40687,
            "product_id": 6984,
            "src": "/product/346/image/2026/05/20/e01ddd59f71fac85b1a3b007644c3c55.jpg",
            "width": 1000,
            "height": 1334,
            "ratio": "0.75",
            "alt": "",
            "position": 1
          }
        }
      ]
    },
    "client_details": {
      "id": 107,
      "inquiry_id": 216,
      "shop_id": 346,
      "country_code": "",
      "region_name": "",
      "city": "",
      "client_type": 1,
      "browser_ip": "119.166.179.91",
      "browser_lang": "en-US",
      "browser_height": "945",
      "browser_width": "1905",
      "user_agent": "Chrome",
      "referring_site": "http://your-domain.com/apimanager666/products/category/list",
      "fist_loading_url": "http://your-domain.com/collections/xxx",
      "created_at": "2026-07-02 12:25:13",
      "updated_at": "2026-07-02 12:25:13",
      "country_name": { "name": "", "cn_name": "" }
    }
  },
  "message": "success"
}
```

## 返回字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.info` | object | 询盘详情对象（字段同 [列表](./list.md) 元素，另含 `products`） |
| `data.info.products` | array | 关联商品数据数组（`product_ids` 为空时也为空） |
| `data.client_details` | object | 顾客来源信息（浏览器/IP/国家地域等） |

### info.products 元素字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 商品 ID |
| `handle` | string | 商品 URL 别名 |
| `title` | string | 商品标题 |
| `type` | int | 商品类型 |
| `status` | int | `1` 上架/正常，`2` 下架 |
| `qty` | int | 库存数量 |
| `image` | object | 主图对象（`src`/`width`/`height`/`ratio`/`alt`/`position` 等；`created_at`/`updated_at` 为 Unix 时间戳） |

### client_details 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `inquiry_id` | int | 关联询盘 ID |
| `country_code` | string | 国家代码（可能为空） |
| `region_name` | string | 地区/省州名称 |
| `city` | string | 城市 |
| `browser_ip` | string | 顾客浏览器 IP |
| `browser_lang` | string | 浏览器语言，如 `en-US` |
| `browser_width` / `browser_height` | string | 浏览器视口宽/高（px） |
| `user_agent` | string | 浏览器 UA，如 `Chrome` |
| `referring_site` | string | 来源页面 URL |
| `fist_loading_url` | string | 首次加载页面 URL（接口原始字段名，拼写沿用系统返回） |
| `country_name.name` | string | 国家英文名 |
| `country_name.cn_name` | string | 国家中文名 |

## 注意事项

1. `product_ids` 为空数组时，`products` 也为空。
2. `client_details` 地域字段可能因未解析而为空字符串。
3. `image.created_at`/`updated_at` 为 Unix 时间戳，与询盘的日期时间字符串格式不同。
4. `fist_loading_url` 为系统原始字段名（拼写沿用），表示首次加载页面地址。
5. `code 10000025`（非 B2B，本模块为 B2B 内置功能）→ 立即停止。

## 相关接口

[列表](./list.md) · [保存](./save.md) · [更改状态](./change-status.md)

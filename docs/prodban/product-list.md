# 商品禁售-商品列表

> 路径：`GET /api/skill/addons-prodban/get-prodban-product-list`
> 分页获取指定禁售方案关联的商品列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，缺省为 1 |
| `pageSize` | int | 否 | 每页条数，缺省为 20 |
| `prodban_id` | int | 是 | 禁售方案 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 28,
        "shop_id": 15,
        "product_id": 7146,
        "product": {
          "id": 7146,
          "title": "Fancy Girls Layered Dresses Children Performance Halloween Costumes Fox Cosplay Tutu Dress for Kids",
          "handle": "fancy-girls-layered-dresses-children-performance-halloween-costumes-fox-cosplay-tutu-dress-for-kids",
          "image": {
            "id": 41491,
            "product_id": 7146,
            "src": "/product/15/image/2026/07/29/295b2abcc70f03b1378a135162287d4e.png",
            "width": 0,
            "height": 0,
            "ratio": "0.00",
            "alt": "",
            "position": 1,
            "created_at": 1785299863,
            "updated_at": 1785299863
          }
        }
      },
      {
        "id": 27,
        "shop_id": 15,
        "product_id": 7147,
        "product": {
          "id": 7147,
          "title": "Fancy Girls Layered Dresses Children Performance Halloween Costumes Fox Cosplay Tutu Dress for Kids",
          "handle": "fancy-girls-layered-dresses-children-performance-halloween-costumes-fox-cosplay-tutu-dress-for-kids-6q6hfgac",
          "image": {
            "id": 41499,
            "product_id": 7147,
            "src": "/product/15/image/2026/07/29/f7aaf318f4298a4ea208ad38a68105bf.png",
            "width": 0,
            "height": 0,
            "ratio": "0.00",
            "alt": "",
            "position": 1,
            "created_at": 1785301698,
            "updated_at": 1785301698
          }
        }
      }
    ],
    "total": 3,
    "pageSize": 2,
    "totalPage": 2
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | object | 返回数据 |
| `data.list` | array | 关联商品列表 |
| `data.total` | int | 关联商品总数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |

### list 元素字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 关联记录 ID |
| `shop_id` | int | 店铺 ID |
| `product_id` | int | 商品 ID |
| `product` | object | 商品信息（见下表） |

### product 对象字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 商品 ID |
| `title` | string | 商品标题 |
| `handle` | string | 商品 handle（URL 别名） |
| `image` | object | 商品主图信息（见下表） |

### image 对象字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 图片 ID |
| `product_id` | int | 商品 ID |
| `src` | string | 图片路径（相对路径，需拼接网站基础 URL 得到完整图片地址，见[得到网站基础URL](../shop-info/site_base_url.md)） |
| `width` | int | 图片宽度 |
| `height` | int | 图片高度 |
| `ratio` | string | 图片宽高比 |
| `alt` | string | 图片替代文本 |
| `position` | int | 图片位置排序 |
| `created_at` | int | 创建时间（Unix 时间戳） |
| `updated_at` | int | 更新时间（Unix 时间戳） |

## 注意

- 接口地址中的 `get-prodban-product-list` 为实际接口路径；骨架文件名为 `waimaoya-skill-api-addons-prodban-product-list.md`，文档标题与接口对应关系以此文档为准
- pageNum、pageSize 为选填，缺省分别为 1 和 20
- 商品图片 src 为相对路径（如 `/product/15/image/2026/07/29/xxx.png`），实际访问地址 = 网站基础 URL + src，参见[得到网站基础URL](../shop-info/site_base_url.md)
- 添加/移除方案关联商品请调用「更新商品」接口

## 请求示例

```bash
curl --location --request GET 'https://your-domain.com/apimanager666/api/skill/addons-prodban/get-prodban-product-list?pageNum=1&pageSize=2&prodban_id=15' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

# 商品配置-获取

> 路径：`GET /api/skill/product/get-product`
> 此接口用于获取商品相关的系统配置

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "out_stock_show_price": 1,
        "no_handle_redirect_home": 2,
        "product_out_visit_status": 1,
        "description_show_image_type": 1,
        "description_show_merge_image_type": 1,
        "delete_also_remove_image": 1,
        "is_show_product_id": 2,
        "also_like_is_random": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 配置数据 |
| `out_stock_show_price` | int | 售罄商品价格显示。`1` = 售罄商品显示价格，`2` = 售罄商品不显示价格 |
| `no_handle_redirect_home` | int | 不存在商品处理。`1` = 跳转到首页，`2` = 不跳转，显示 Not found |
| `product_out_visit_status` | int | 下架商品访问。`1` = 前台可访问显示 Sold Out，`2` = 判定为不存在商品 |
| `description_show_image_type` | int | 商品描述显示橱窗图。`1` = 不显示，`2` = 显示到顶部，`3` = 显示到底部 |
| `description_show_merge_image_type` | int | 商品描述显示拼图。`1` = 不展示，`2` = 显示到顶部，`3` = 显示到底部 |
| `delete_also_remove_image` | int | 商品删除时同时删除图片文件。`1` = 删除图片文件，`2` = 不删除 |
| `is_show_product_id` | int | 商品管理是否显示 ID。`1` = 显示，`2` = 隐藏 |
| `also_like_is_random` | int | 商品详情页推荐。`1` = 专辑内随机推荐，`2` = 专辑 top 推荐 |

## 注意
1. GET 请求，无需传参
2. 与 [商品配置-保存](./product_set.md)  配套使用，get 获取配置，set 保存配置

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product/get-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

# 尺码表-列表

> 路径：`GET /api/skill/addons-sizechart/list`
> 获取「尺码表」插件的尺码表列表。尺码表，并不仅仅是服装尺码长度，还包含重量，体积等单位。前台商城，商品详情页，可看到尺码表，点击尺码表按钮后，即可在弹窗，看到尺码表的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 10 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 17,
                "status": 1,
                "priority": 1,
                "name": "尺码表新建",
                "icon_type": 2,
                "product_type": 1,
                "created_at": "2023-10-14 16:08:22",
                "updated_at": "2026-08-01 14:42:06",
                "shop_id": 15,
                "icon_image": "/product/15/image/2025/09/05/b25bdfd2561d71767078e8eb82cb3aa9.webp"
            },
            {
                "id": 16,
                "status": 1,
                "priority": 0,
                "name": "多语言尺码表",
                "icon_type": 1,
                "product_type": 3,
                "created_at": "2023-10-14 07:31:56",
                "updated_at": "2023-10-14 11:10:31",
                "shop_id": 15,
                "icon_image": ""
            }
        ],
        "total": 2,
        "pageSize": 10,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array | 尺码表列表 |
| `data.list[].id` | int | 尺码表 id |
| `data.list[].status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.list[].priority` | int | 权重，值越高越优先被商品匹配（商品存在于多个不同的尺码表，则优先匹配 priority 的值高的） |
| `data.list[].name` | String | 尺码表名称 |
| `data.list[].icon_type` | int | 尺码表图标类型：`1` 常见图标，`2` 自定义图标 |
| `data.list[].icon_image` | String | 图标路径，`icon_type` 的值为 2 的时候有效。如果不是 http 开头，那么可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`api_base_url`，拼接得到图片的完整 url |
| `data.list[].product_type` | int | 商品关联类型：`1` 全部商品，`2` 指定商品专辑，`3` 指定商品 |
| `data.list[].created_at` | String | 创建时间 |
| `data.list[].updated_at` | String | 更新时间 |
| `data.list[].shop_id` | int | 店铺 id |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意
1. 通过该接口可以获取尺码表 id，用于 [尺码表-详细](./info.md)、[尺码表-更新](./update.md)、[尺码表-更改状态](./change-status.md)、[尺码表-删除](./delete.md) 等接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-sizechart/list?pageNum=1&pageSize=10' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

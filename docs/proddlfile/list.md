# 商品说明文件下载-列表

> 路径：`GET /api/skill/addons-proddlfile/list`
> 获取「商品说明文件下载」插件的下载文件列表，支持按名称搜索、按创建时间范围筛选、分页。简单说，就是"查看所有下载文件的清单"。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `name` | String | 否 | 下载文件名称，模糊搜索（只要名称里包含这个词就会匹配），如 `下载` |
| `created_at_begin` | String | 否 | 创建时间（开始），格式：`2020-01-01 00:00:00`，只查这个时间之后创建的 |
| `created_at_end` | String | 否 | 创建时间（结束），格式：`2027-01-01 00:00:00`，只查这个时间之前创建的 |
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 12,
                "shop_id": 15,
                "status": 1,
                "name": "下载文件",
                "created_at": "2024-11-16 13:25:25",
                "updated_at": "2025-10-31 14:20:21"
            },
            {
                "id": 6,
                "shop_id": 15,
                "status": 1,
                "name": "我的下载3",
                "created_at": "2023-09-13 18:57:32",
                "updated_at": "2023-09-13 18:57:32"
            }
        ],
        "total": 6,
        "pageSize": 20,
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
| `data.list` | Array | 下载文件列表（每个元素代表一个下载文件） |
| `data.list[].id` | int | 下载文件 id（后续查询详情、更新、删除都要用到它） |
| `data.list[].shop_id` | int | 店铺 id |
| `data.list[].status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.list[].name` | String | 下载文件名称（后台查看用的名称） |
| `data.list[].created_at` | String | 创建时间 |
| `data.list[].updated_at` | String | 更新时间 |
| `data.total` | int | 符合条件的总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意
1. 拿到 `data.list[].id` 后，可以继续调用其他接口：
   - [商品说明文件下载-详细](./info.md)：查某个下载文件的完整配置
   - [商品说明文件下载-更新](./update.md)：修改下载文件
   - [商品说明文件下载-删除](./delete.md)：删除下载文件
   - [商品说明文件下载-商品列表](./product-list.md)：查它关联的商品

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-proddlfile/list?name=下载&created_at_begin=2020-01-01 00:00:00&created_at_end=2027-01-01 00:00:00&pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

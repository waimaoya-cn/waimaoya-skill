# 商品自定义属性-列表

> 路径：`GET /api/skill/addons-additionattr/list`
> 获取「商品自定义属性」插件的自定义属性组列表。商品自定义属性指的是在商品详情页加购前让顾客勾选的属性（如颜色尺码下拉、文本输入、文件上传、勾选条款等），与库存无直接关系，区别于商品规格属性。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | string | 否 | 自定义属性组名称，模糊搜索，如 `copy` |
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `created_at_begin` | string | 否 | 创建时间开始，格式：`2023-01-01 00:00:00` |
| `created_at_end` | string | 否 | 创建时间结束，格式：`2026-11-11 00:00:00` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 66,
                "shop_id": 15,
                "status": 1,
                "title": "212 [copy] [copy]",
                "description": "2121",
                "created_at": "2024-10-14 17:14:27",
                "updated_at": "2024-10-14 17:14:27"
            },
            {
                "id": 64,
                "shop_id": 15,
                "status": 1,
                "title": "只有自定义颜色 + 自定义size （正常自定义属性） [copy]",
                "description": "",
                "created_at": "2024-10-13 12:25:09",
                "updated_at": "2024-10-13 12:25:09"
            },
            {
                "id": 63,
                "shop_id": 15,
                "status": 1,
                "title": "212 [copy]",
                "description": "2121",
                "created_at": "2024-10-07 20:11:36",
                "updated_at": "2024-10-07 20:11:36"
            }
        ],
        "total": 3,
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
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 自定义属性组列表 |
| `data.list[].id` | int | 自定义属性组 id |
| `data.list[].shop_id` | int | 店铺 id |
| `data.list[].status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.list[].title` | string | 自定义属性组，名称 |
| `data.list[].description` | string | 属性组描述 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意

1. 通过该接口可以获取自定义属性组的 id，用于 [商品自定义属性-详细](./info.md)、[商品自定义属性-商品列表](./products.md) 等接口。
2. 如需获取全部自定义属性组（下拉条选择用途），可调用 [商品自定义属性-下拉条列表](./select-list.md) 接口。
3. `created_at_begin` 与 `created_at_end` 需同时提交才生效；单独提交其中一个时时间过滤不生效。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-additionattr/list?title=copy&pageNum=1&pageSize=10&created_at_begin=2023-01-01 00:00:00&created_at_end=2026-11-11 00:00:00' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

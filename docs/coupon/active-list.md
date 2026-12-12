# 优惠券-列表-已激活列表

> 路径：`GET /api/skill/coupon/get-all-active-list`
> 此接口用于获取所有激活状态（进行中）的优惠券简要列表，仅返回 `id`、`code`、`title`。未开始和已结束的优惠券不会出现在此列表中。主要用于下拉框选择优惠券时的数据源。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 70,
            "code": "LX4ABQ14",
            "title": "terry coupon"
        },
        {
            "id": 69,
            "code": "LX4ABQ14",
            "title": "terry coupon"
        },
        {
            "id": 68,
            "code": "0VF3615B",
            "title": "2121"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array[Object] | 进行中的优惠券列表（简要信息） |
| `id` | int | 优惠券 ID |
| `code` | string | 优惠券码 |
| `title` | string | 优惠券标题 |

## 注意
1. 仅返回当前进行中（`activity_status = 2`）的优惠券
2. 返回精简字段，适用于下拉选择、订单关联优惠券等场景
3. 获取完整优惠券信息请使用 [优惠券-详细](./info.md) 或 [优惠券-列表-全部](./list.md)

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/coupon/get-all-active-list' \
--header 'skill-access-token: {your-skill-access-token}'
```

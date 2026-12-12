# 会员等级-详细

> 路径：`GET /api/skill/addons-customervip/info`
> 根据会员等级 ID 获取单个会员等级的完整详情。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 会员等级 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 11,
    "shop_id": 15,
    "title": "至尊会员",
    "level": 5,
    "rate": 60,
    "status": 1,
    "created_at": "2024-05-24 13:59:18",
    "updated_at": "2026-03-30 16:56:01"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 会员等级详情 |
| `data.id` | int | 会员等级 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 会员等级名称 |
| `data.level` | int | 会员等级（数值） |
| `data.rate` | int | 折扣比率，填写 80 相当于打八折；不想打折填 100 |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `id` 必须为已存在的会员等级 ID，可通过 [会员等级-列表](./list.md) 获取。
2. 详细接口返回的数据结构可作为 [会员等级-保存](./save.md) 请求体的参考（更新类接口为全量更新，先查详情再修改提交）。
3. 查询不存在的 id 时，接口返回 code = 200、data = []（空数组，并非错误）。
4. `id` 缺省时返回错误码 `106701001`（customervip id is empty）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-customervip/info?id=11' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

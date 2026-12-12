# 电商平台导流-平台-删除

> 路径：`POST /api/skill/addons-thirdbuy/delete-platform`
> 删除店铺已添加的平台。删除后该平台不再显示在前台商城商品详情页。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 平台 ID |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为平台 ID，可通过 [电商平台导流-平台-列表](./platform-list.md) 获取。
2. 平台删除后如需恢复，可重新通过 [电商平台导流-添加多个平台](./platform-add-mutil.md) 添加。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/delete-platform' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 85
}'
```

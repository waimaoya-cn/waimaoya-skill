# pinterest-获取配置

> 路径：`GET /api/skill/addons-pinterest/ads-get`
> 获取 pinterest 广告配置（开启状态、Pinterest Tag ID）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "tag_id": "2612429819107"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | pinterest 广告配置 |
| `data.status` | int | pinterest 开启状态：1开启，2关闭 |
| `data.tag_id` | string | Pinterest Tag ID |
| `message` | string | 提示信息 |

## 注意
1. pinterest 广告目前只支持 B2C 类型的店铺，不支持 B2B 类型的店铺。
2. 保存配置使用 [pinterest-保存配置](./ads-set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-pinterest/ads-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

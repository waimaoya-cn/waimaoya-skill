# facebook-获取配置

> 路径：`GET /api/skill/addons-facebook/get`
> 获取 facebook 像素配置列表（支持多 pixel，可在不同页面设置不同 pixel）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "pixel_id": "32424234",
      "page_type": "all",
      "fca_test_event_code": "112233",
      "fca_status": 1,
      "fca_access_token": "qqqqqqqq"
    },
    {
      "pixel_id": "98989898",
      "page_type": "home",
      "fca_test_event_code": "",
      "fca_status": 2,
      "fca_access_token": ""
    }
  ],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 像素配置数组（支持多 pixel） |
| `data[].pixel_id` | string | facebook pixel id |
| `data[].page_type` | string | 绑定页面类型，all 代表全部页面类型，其他为具体的页面类型（如 home 就是首页），通过 [页面类型列表](../shop-info/page_types.md) 获取 |
| `data[].fca_status` | int | 转化 API 开启状态：1开启，2关闭 |
| `data[].fca_test_event_code` | string | 转化 API 测试事件 Code |
| `data[].fca_access_token` | string | 转化 API Access Token |
| `message` | string | 提示信息 |

## 注意
1. facebook 支持多 pixel，可以在不同的页面设置不同的 pixel。
2. `page_type` 为 all 代表全部页面，其他值为具体页面类型，通过 [页面类型列表](../shop-info/page_types.md) 获取。
3. 保存配置使用 [facebook-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-facebook/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# google analysis-保存配置

> 路径：`POST /api/skill/addons-google/analysis-set`
> 保存 Google Analysis（GA）的衡量 id 配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `measurement_id` | string | 是 | Google Analysis 衡量 id |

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

> GA 是必配的，否则下面的 google ads 将无法使用！

1. `measurement_id` 为 Google Analytics 的衡量 id，必填。
2. WaiMaoYa 对 GA 的高级电子商务功能（Enhanced Ecommerce）进行了 js 打点，可追踪产品浏览、加入购物车、下单等数据，您不需要做额外的事情。
3. **配置 google advertise 之前，必须配置 GA（google analysis），否则 google advertise 将无法使用**。
4. 建议先调用 [google analysis-获取配置](./analysis-get.md) 接口获取当前衡量 id，在此基础上修改后保存。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-google/analysis-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "measurement_id": "88888888"
}'
```

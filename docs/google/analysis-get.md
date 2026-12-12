# google analysis-获取配置

> 路径：`GET /api/skill/addons-google/analysis-get`
> 获取 Google Analysis（GA）的衡量 id 配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "measurement_id": "88888888"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | GA 配置信息 |
| `data.measurement_id` | string | Google Analysis 衡量 id |
| `message` | string | 提示信息 |

## 注意

> GA 是必配的，否则下面的 google ads 将无法使用！

1. `measurement_id` 为 Google Analytics 的衡量 id（Measurement ID）。
2. WaiMaoYa 对 GA 的高级电子商务功能进行了 js 打点，您只需要将 GA 的衡量 id 填写到 WaiMaoYa 系统即可，js 打点由 WaiMaoYa 完成。
3. 本接口与 [google analysis-保存配置](./analysis-set.md) 接口配对使用：先调用本接口获取当前衡量 id，修改后再调用保存配置接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-google/analysis-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

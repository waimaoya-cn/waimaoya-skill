# 地址信息自动补全-获取配置

> 路径：`GET /api/skill/addons-autoaddress/get`
> 获取地址信息自动补全插件的配置信息（开启状态、Google Maps API Key）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "apikey": "AIzaS*****************************moWAA"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.apikey` | string | Google Maps API Key（用于地址自动补全服务，示例中已脱敏显示） |
| `message` | string | 提示信息 |

## 注意

1. `apikey` 为 Google Maps API Key，用于 Google Maps JavaScript API 地点库的自动补全功能。
2. 保存配置使用 [地址信息自动补全-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-autoaddress/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

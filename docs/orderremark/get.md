# 订单结账备注-获取配置

> 路径：`GET /api/skill/addons-orderremark/get`
> 获取订单结账备注插件的配置信息（插件开关状态）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 插件开关状态：1开启，2关闭 |
| `message` | string | 提示信息 |

## 注意
1. 保存配置使用 [订单结账备注-保存配置](./set.md) 接口。
2. 本接口与 [订单结账备注-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置，修改后再调用保存配置接口提交，不要跳过获取配置直接保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderremark/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

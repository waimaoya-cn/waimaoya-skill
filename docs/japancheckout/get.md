# 日本订单结账页-获取配置

> 路径：`GET /api/skill/addons-japancheckout/get`
> 获取日本订单结账页插件的配置信息（插件状态、启用条件）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "condition": 2
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 插件状态：1开启，2关闭 |
| `data.condition` | int | 启用条件，详见下方对照表 |
| `message` | string | 提示信息 |

### condition 启用条件对照表

| condition | 说明 |
|------|------|
| 1 | 前台商城的语言是日语 |
| 2 | 前台商城的货币是日币 |
| 3 | 前台商城的货币是日币，并且语言是日语 |
| 4 | 强制使用日本订单结账页效果 |

## 注意

1. 启用后，日本订单结账页按照日本逻辑 UI 优化：收货地址按省 → 城市 → address 的顺序；输入邮编自动获取省、城市、address 信息并自动填写。
2. 本接口与 [日本订单结账页-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置，修改后再调用保存配置接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-japancheckout/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

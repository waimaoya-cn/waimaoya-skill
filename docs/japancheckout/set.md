# 日本订单结账页-保存配置

> 路径：`POST /api/skill/addons-japancheckout/set`
> 保存日本订单结账页插件的配置信息（插件状态、启用条件）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件状态：1开启，2关闭 |
| `condition` | int | 是 | 启用条件，值为下面的几个：1代表前台商城的语言是日语，2代表前台商城的货币是日币，3代表前台商城的货币是日币并且语言是日语，4代表强制使用日本订单结账页效果 |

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

1. `status`、`condition` 均为必填。
2. `condition` 启用条件：1=前台语言是日语，2=前台货币是日币，3=货币是日币且语言是日语，4=强制使用日本订单结账页效果。
3. 启用后，日本订单结账页按日本逻辑优化：收货地址由大到小（省 → 城市 → address）；输入日本邮编自动获取省、城市、address 信息并自动填写；邮箱底部显示手机邮箱拒收说明。
4. 保存前建议先通过 [日本订单结账页-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-japancheckout/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "condition": 2
}'
```

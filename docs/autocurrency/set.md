# 访客国家货币弹窗-保存配置

> 路径：`POST /api/skill/addons-autocurrency/set`
> 保存访客国家货币弹窗插件的配置信息（状态、触发页面、延迟时间、下次弹窗时间）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件状态：1开启，2关闭 |
| `target_page_value` | array | 是 | 触发页面，顾客访问这些页面触发访客国家货币弹窗，通过 [访客国家货币弹窗-页面类型](./page-types.md) 获取页面类型列表 |
| `popup_delay` | int | 是 | 延迟弹窗时间，单位：秒。顾客第一次访问，页面加载完成后，延迟多少秒后，再弹窗 |
| `expire_days` | int | 是 | 下次弹窗时间，用户关闭弹窗后，下次什么时候继续弹窗，也就是间隔多少天 |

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

1. `status`、`target_page_value`、`popup_delay`、`expire_days` 均为必填。
2. 您的网站必须套了 cf（Cloudflare）该功能才会生效，否则无法使用。
3. 保存前建议先通过 [访客国家货币弹窗-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
4. `status` 缺省时会被置为 2（关闭）；`target_page_value`、`popup_delay`、`expire_days` 缺省时保持原值。为避免误关闭插件，请务必显式传 `status`，并建议完整提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-autocurrency/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "target_page_value": [
    "search",
    "collection",
    "product",
    "home"
  ],
  "popup_delay": 3,
  "expire_days": 1
}'
```

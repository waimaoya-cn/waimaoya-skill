# 地址信息自动补全-保存配置

> 路径：`POST /api/skill/addons-autoaddress/set`
> 保存地址信息自动补全插件的配置信息（开启状态、Google Maps API Key）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `apikey` | string | 是 | Google Maps API Key（用于地址自动补全服务） |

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

1. `status`、`apikey` 均为必填；`status` 缺省提交时插件将被关闭（置为 2）。
2. `apikey` 需要是有效的 Google Maps API Key，且已启用 Google Maps JavaScript API 的地点库（Places Library）权限，否则前台地址自动补全功能无法生效。
3. 开启后（`status=1`），用户在结账页面输入收货地址时会即时进行地点预测，自动补全完整地址。
4. 示例中的 apikey 已脱敏显示，实际使用时填写完整的 API Key。
5. 保存时建议先调用 [地址信息自动补全-获取配置](./get.md) 获取当前配置，在此基础上修改后提交（获取配置与保存配置配对使用）。`apikey` 提交 GET 返回的脱敏值时，系统会保留原 Key，不会覆盖。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-autoaddress/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "apikey": "AIzaS*****************************moWAA"
}'
```

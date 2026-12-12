# 商品禁售-保存配置

> 路径：`POST /api/skill/addons-prodban/set`
> 保存商品禁售插件的开关状态。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开关状态：1 = 开启，2 = 关闭 |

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
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | array | 返回数据，成功时为空数组 |

## 注意

- 该接口为全量保存：提交什么 status，插件开关就是什么状态
- 只有开启插件（status = 1）后，前台商城才会执行禁售逻辑
- status 为必填：开启/关闭插件请务必显式传 status（1 = 开启，2 = 关闭）；缺省 status 时接口不报错，但不会修改当前开关状态
- 保存前建议先调用 [商品禁售-获取配置](./get.md) 获取当前开关状态，修改后再提交保存（获取配置与保存配置配对使用）

## 请求示例

```bash
curl --location --request POST 'https://your-domain.com/apimanager666/api/skill/addons-prodban/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1
}'
```

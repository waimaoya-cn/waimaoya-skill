# 商品列表描述-获取配置

> 路径：`GET /api/skill/addons-prodlistattr/get`
> 获取商品列表描述插件的配置信息（开启状态、显示位置）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "position": 3
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.status` | int | 插件「商品列表描述」开启状态，1开启，2关闭 |
| `data.position` | int | 显示位置，仅在 vue 模版中使用 |
| `message` | string | 提示信息 |

## 注意
1. `status` 为插件开启状态：1 开启，2 关闭。
2. `position` 为显示位置，**仅在 vue 模版中有效**；新架构模版（mirox、birox）有着更强的子卡片配置，因此不使用该配置。位置的可选值可通过 [商品列表描述-位置列表](./positions.md) 接口获取。
3. 保存配置使用 [商品列表描述-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodlistattr/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

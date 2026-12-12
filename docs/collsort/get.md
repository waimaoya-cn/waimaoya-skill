# 专辑商品动态排序-获取配置

> 路径：`GET /api/skill/addons-collsort/get`
> 获取专辑商品动态排序插件的配置信息（插件开关状态）。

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
1. `status=1` 表示插件已开启，前台专辑页面的 `showspu` 参数动态排序功能生效。
2. 保存配置使用 [专辑商品动态排序-保存配置](./set.md) 接口，本接口与保存配置接口配对使用，不要跳过获取配置直接保存。
3. 从未保存过配置时，本接口返回默认值 `status=2`（关闭）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-collsort/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

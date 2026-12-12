# 商品属性色卡-获取配置

> 路径：`GET /api/skill/addons-colorcard/get`
> 获取商品属性色卡插件的配置信息，包括插件开关状态、色卡尺寸

## 请求参数

无请求参数，直接调用即可。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "show_type": 2
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.status` | int | 插件开启状态：`1` 开启，`2` 关闭 |
| `data.show_type` | int | 色卡尺寸：`1` 小，`2` 中，`3` 大 |

## 注意
1. 使用色卡功能前，先调用本接口确认 `status` 为 `1`（插件开启）。
2. 修改配置时，推荐流程：先通过本接口获取当前配置，修改后再通过 [商品属性色卡-保存配置](./set.md) 保存。
3. 从未保存过配置时，`status` 默认返回 2（关闭）、`show_type` 默认返回 2（中）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-colorcard/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

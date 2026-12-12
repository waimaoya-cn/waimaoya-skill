# 商品附加属性-获取配置

> 路径：`GET /api/skill/addons-prodattr/get`
> 获取商品附加属性插件的配置信息。

## 请求参数

无请求参数。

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
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 插件开启状态。`1` 开启，`2` 关闭 |
| `data.show_type` | int | 显示位置。在前台商城商品详情页显示商品附加属性的位置。`1` 商品描述内容顶部，`2` 商品描述右侧的 tab 中显示 |

## 注意
1. 本 API 与 [商品附加属性-保存配置](./set.md) 配对使用：先通过本 API 获取配置，修改后调用保存配置 API 保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodattr/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

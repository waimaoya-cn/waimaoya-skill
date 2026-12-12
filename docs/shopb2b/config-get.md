# B2B询盘-获取配置

> 路径：`GET /api/skill/shopb2b/get`
> 获取 B2B 店铺询盘功能的配置，包括前台价格显示和询价表单电话字段设置。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "show_price": 2,
        "inquire_phone_status": 2
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.show_price` | int | 前台商城是否显示商品价格：`1` 展示，`2` 不展示 |
| `data.inquire_phone_status` | int | 询价表单电话字段显示类型：`1` 必填，`2` 选填，`3` 隐藏（表单不显示电话输入框） |

## 注意

1. 本接口与 [B2B询盘-保存配置](./config-set.md) 配对使用：先调用本接口获取当前配置，在此基础上修改后调用保存配置接口保存。
2. `show_price` 控制前台商城商品价格显示：`1` 展示，`2` 不展示；`inquire_phone_status` 控制询价表单电话字段：`1` 必填，`2` 选填，`3` 隐藏。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/shopb2b/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

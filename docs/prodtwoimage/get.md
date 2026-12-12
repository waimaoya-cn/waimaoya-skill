# 商品移入换图-获取配置

> 路径：`GET /api/skill/addons-prodtwoimage/get`
> 获取商品移入换图功能的配置状态。开启后商品列表页鼠标悬停时自动切换为第二张图片。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 功能开关：`1` 开启，`2` 关闭 |

## 注意

1. 配对接口：[商品移入换图-保存配置](./set.md)；使用流程：先通过本接口获取当前配置 → 修改 → 调用 Set 接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodtwoimage/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

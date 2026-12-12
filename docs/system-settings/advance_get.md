# 系统-高级设置-获取

> 路径：`GET /api/skill/system-setting/advance-get`
> 此接口用于获取系统高级设置

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "product_search_type": "1",
        "product_search_like_type": "2",
        "download_file_type": 1,
        "referrerpolicy": 1,
        "liquid_debug": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 高级设置数据 |
| `product_search_type` | int | 商品搜索模式。`1` = Mysql 模糊搜索，`2` = Mysql 全文搜索 |
| `product_search_like_type` | int | 商品搜索匹配。`1` = 全部匹配，`2` = 包含匹配 |
| `download_file_type` | int | 文件下载类型。`1` = 直接下载，`2` = 通过 email 附件发送 |
| `referrerpolicy` | int | 盗链设置。`1` = 开启，`2` = 关闭 |
| `liquid_debug` | int | Liquid 模版开发模式。`1` = 开启，`2` = 关闭 |

## 注意
1. GET 请求，无需传参
2. 与 [系统-高级设置-保存](./advance_set.md)  配套使用，get 获取配置，set 保存配置

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/advance-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

# 系统-基本设置-获取

> 路径：`GET /api/skill/system-setting/basic-get`
> 此接口用于获取系统基础设置

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "site_status": 1,
        "site_name": "waimaoya331",
        "site_ico": "",
        "order_guest_query": "1",
        "site_logo": "/common/15/image/2023/04/27/xxx.png",
        "site_email": "customer@example.com",
        "language": "en",
        "currency": "USD",
        "timezone": "Asia/Hong_Kong",
        "handle_type": "1",
        "order_number_prefix": "",
        "order_number_suffix": ""
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 基础设置数据 |
| `site_status` | int | 网站状态。`1` = 开启，`2` = 关闭 |
| `site_name` | string | 网站名称 |
| `site_logo` | string | 网站 Logo 图片路径 |
| `site_ico` | string | 网站 ICO 图标路径 |
| `site_email` | string | 网站邮箱 |
| `data.language` | string | 站点默认语言编码，如 `fr`（法语） |
| `data.currency` | string | 站点默认货币编码，如 `USD` |
| `timezone` | string | 时区 |
| `order_guest_query` | string | 游客订单查询。`1` = 开启，`2` = 关闭 |
| `order_number_prefix` | string | 订单编号前缀 |
| `order_number_suffix` | string | 订单编号后缀 |
| `handle_type` | string | Handle 生成模式。`1` = 仅字母数字下划线连接符，`2` = 更广泛匹配 |

## 注意
1. GET 请求，无需传参
2. 与 [系统-基本设置-保存](./basic_set.md)  配套使用，先get 获取配置，进行修改，然后set 保存配置, 注意，货币不可以通过这个api进行保存
3. 实测返回类型：`site_status` 为 int；`order_guest_query`、`handle_type` 等为字符串（数字字符串），调用时按字符串处理即可。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/basic-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

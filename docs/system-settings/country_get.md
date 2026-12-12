# 系统-国家设置-获取

> 路径：`GET /api/skill/system-setting/country-get`
> 此接口用于获取当前国家相关配置。该配置用于订单结账页面收货地址部分，控制国家下拉列表的内容

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 2,
        "countrys": ["AL", "DZ", "CX", "CC"],
        "sorts": ["AX", "AL"]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 当前国家配置数据 |
| `status` | int | 展示国家类型。`1` = 所有国家/地区，`2` = 选中的国家/地区 |
| `countrys` | Array[string] | 选中的国家简码数组。当 `status` 为 `2` 时有效，`status` 为 `1` 时无效 |
| `sorts` | string | 国家优先级排序（序列化字符串）。排序中的国家简码优先显示在下拉列表顶部；未设置时返回空字符串 `""` |

## 注意
1. GET 请求，无需传参
2. 此接口通常用于配合 [系统-国家设置-保存](./country_set.md) 使用：先通过本接口获取当前配置，修改后再调用保存接口全量提交

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/country-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

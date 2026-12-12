# 系统-国家设置-保存

> 路径：`POST /api/skill/system-setting/country-set`
> 此接口用于保存国家相关配置。该国配置用于订单结账页面收货地址部分，控制国家下拉列表的内容

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 展示国家类型。`1` = 所有国家/地区，`2` = 选中的国家/地区 |
| `countrys` | Array[string] | 是 | 选中的国家简码数组。当 `status` 为 `2` 时有效，可传空数组。国家简码从[得到国家和省列表](../shop-info/country_list.md) 返回数据中 `code` 字段获取 |
| `sorts` | Array[string] | 是 | 国家优先级排序。数组中的国家简码将优先显示到国家下拉列表的最顶部，可传空数组。国家简码从基础 - 获取国家列表 API 返回数据中 `code` 字段获取 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. 所有字段均为必填
2. 该配置影响订单结账页收货地址部分的国家下拉列表内容
3. `status` 为 `1` 时显示所有国家/地区，`countrys` 无效；`status` 为 `2` 时仅显示 `countrys` 中指定的国家
4. `sorts` 指定的国家会优先排列在下拉列表顶部
5. 保存前必须先调用 [系统-国家设置-获取](./country_get.md)  获取当前配置，然后修改需要的字段，再将所有字段一并提交保存
6. 注意：api保存是全量保存，即时您只配置修改一个选项，也要进行全量保存，因此，先通过获取api得到数据，然后进行更改数据，然后进行保存

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-setting/country-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 2,
    "countrys": ["AL", "DZ", "CX", "CC"],
    "sorts": ["AX", "AL"]
}'
```

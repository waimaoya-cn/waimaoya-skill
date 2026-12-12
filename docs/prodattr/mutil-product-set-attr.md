# 商品附加属性-商品批量设置属性

> 路径：`POST /api/skill/addons-prodattr/product-mutil-update`
> 为多个商品批量设置附加属性及其子项值。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_ids` | array | 是 | 商品 ID 列表。通过 [商品-列表](../products/api/product-list.md) 搜索获取 |
| `attr_infos` | array | 是 | 商品添加的附加属性信息数组 |
| `update_type` | int | 是 | 更新类型。`1` 覆盖：将商品之前添加的附加属性全部清除，重新添加本次传入的属性；`2` 仅更新：保留商品之前的附加属性值，仅更新本次传入的属性 |

**错误码**：操作失败时返回 `106901009`（mutil update product attr fail）。

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `attr_infos[].attr_id` | int | 是 | 属性 ID。通过 [所有属性以及子项列表](./attr-and-items.md) 获取 |
| `attr_infos[].item_ids` | array | 是 | 属性子项 ID 列表。通过 [所有属性以及子项列表](./attr-and-items.md) 获取 |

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 空数组 |

## 注意
1. `product_ids` 通过 [商品-列表](../products/api/product-list.md) 获取商品 ID。
2. `attr_id` 和 `item_ids` 通过 [所有属性以及子项列表](./attr-and-items.md) 一次性获取所有属性及其子项的 ID。
3. 每次调用会覆盖指定商品在对应属性上的已有子项设置。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodattr/product-mutil-update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "product_ids": [7145],
    "attr_infos": [
        {"attr_id": 43, "item_ids": [83, 84]},
        {"attr_id": 35, "item_ids": [60]},
        {"attr_id": 31, "item_ids": [56]}
    ],
    "update_type": 1
}'
```

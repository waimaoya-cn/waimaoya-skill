# 商品专辑筛选器-保存过滤属性

> 路径：`POST /api/skill/product-collection/set-current-filter-attr`
> 此接口用于保存/配置当前店铺启用的商品专辑筛选条件。可从中选择全部或部分系统支持的筛选条件。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `filter_attrs` | Array[Object] | 是 | 要启用的筛选条件数组，每项包含 `key` 和 `Label`。可选值从 [商品专辑筛选器-全部过滤属性](./filter-all.md) 中获取 |
| `key` | string | 是 | 筛选条件标识。`price` = 按价格，`vendor` = 按供应商/品牌，`availability` = 按可用性 |
| `Label` | string | 是 | 前台展示标签名 |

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
| `data` | Array | 返回数据（成功时为空数组） |

## 操作流程

1. 调用 [商品专辑筛选器-当前过滤属性](./filter-current.md) 获取当前配置
2. 调用 [商品专辑筛选器-全部过滤属性](./filter-all.md) 查看有哪些可用条件
3. 根据需要增删筛选条件后，调用本接口保存

## 注意
1. `filter_attrs` 为全量数组，传入的即为最终生效的筛选条件，未传入的条件将被关闭
2. 系统默认仅支持 `price`、`vendor`、`availability` 三个筛选条件
3. 如需更多筛选属性需使用 Typesense 插件实现

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-collection/set-current-filter-attr' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "filter_attrs": [
        {"Label": "Price", "key": "price"},
        {"Label": "Vendor", "key": "vendor"}
    ]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ **全量覆盖**：未传入的条件将被关闭。启用前先从 [filter-all](./filter-all.md) 获取可选 key 范围。
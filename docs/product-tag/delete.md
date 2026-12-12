# WaiMaoYa-商品Tag-删除

> 路径：`POST /api/skill/product-tag/delete`
> 批量删除商品 Tag

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 商品 Tag ID 数组，可一次删除多个 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

### 错误响应

```json
{
    "code": 100705003,
    "message": "error message"
}
```

`code` 不为 `200` 表示调用失败，具体错误码以实际返回为准。

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 空数组，删除成功无返回数据 |

## 注意
1. `ids` 为商品 Tag ID 数组，支持批量删除。
2. 删除后 Tag 将无法恢复，请谨慎操作。
3. 删除 Tag 移除 tag 的同时，还会删除 tag 和商品的关联关系。
4. 删除的 Tag ID 必须真实存在，传入不存在的 ID 时接口返回删除失败错误（`tag delete fail`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-tag/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "ids": [223]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 批量删除，不可恢复；删除时同步清理 Tag 与商品的关联关系。
# 图片格式转webp-Add Task

> 路径：`POST /api/skill/addons-imagetowebp/add-task`
> 提交图片转换任务，将已有商品的图片（jpg、png）批量转换成 webp 格式。转换 webp 的图片格式，目前只支持：jpg、png。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_type` | int | 是 | 商品选择：1代表全部商品，2代表专辑商品，3代表指定商品 |
| `product_value` | array | 条件必填 | 商品范围值：product_type=2，这里存储商品专辑 id 数组；product_type=3，这里存储商品 id 数组（数组格式）；product_type=1 时为空数组 |
| `origin_image_is_delete` | int | 是 | 原始图片文件是否删除：1是，2否 |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `product_type=1`（全部商品）时，`product_value` 传空数组。
2. `product_type=2`（专辑商品）时，`product_value` 填商品专辑 id 数组。
3. `product_type=3`（指定商品）时，`product_value` 填商品 id 数组。
4. `origin_image_is_delete=1`（删除原始图片）时，转换完成后原始 jpg/png 图片将被删除，仅保留 webp 图片，请谨慎操作。
5. 转换 webp 的图片格式，目前只支持：jpg、png。
6. 如果你开启了 Cloudflare Pro 的图片自动转 webp，提交任务前需要先将 CF Pro 的自动转 webp 功能关掉，否则可能造成冲突（详见 [插件：图片格式转webp](../imagetowebp.md) 的 Cloudflare Pro 注意事项）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-imagetowebp/add-task' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "product_type": 1,
  "product_value": [],
  "origin_image_is_delete": 2
}'
```

## 补充说明（实测/建议）
1. **范围校验宽松（实测）**：product_type=3 但 product_value 为空时接口仍返回 200 且不报错，实际不会转换任何商品；请务必按类型传对应 ID 数组。
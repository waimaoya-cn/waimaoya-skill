# 限时促销-停止活动

> 路径：`POST /api/skill/addons-seckill/end-seckill`
> 手动结束限时促销活动。结束后商品价格将恢复为原来的售价。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 限时促销活动 ID |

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

1. `id` 必须为已存在的活动 ID，可通过 [限时促销-列表](./list.md) 获取。
2. 停止活动后，系统会将商品的原来售价更新到商品的 price 字段，活动状态改为已关闭，并刷新系统缓存和 cf 缓存。
3. 活动结束也可以通过脚本自动结束（脚本周期性检测，发现活动到了结束时间，将状态更改为已结束）。
4. 已创建订单即使活动结束后仍未支付，订单已保存商品价格数据，仍可按照促销价格进行支付。
5. **错误码**：`id` 为空时返回 `106501003`（seckill id is empty）；停止失败时返回 `106501004`（seckill end fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-seckill/end-seckill' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 60
}'
```

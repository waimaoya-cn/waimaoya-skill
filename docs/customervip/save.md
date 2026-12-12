# 会员等级-保存

> 路径：`POST /api/skill/addons-customervip/save`
> 新增或更新会员等级。携带 `id` 为更新已有会员等级，不带 `id` 为新增会员等级。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 会员等级 ID，**更新时必传**，新增时无需传递 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `title` | string | 是 | 会员等级名称 |
| `level` | int | 是 | 会员等级（数值，如 5） |
| `rate` | int | 是 | 折扣比率。会员等级对应的折扣，填写 80，相当于打八折。如果您想对某个商品单独配置折扣比率，您可以在商品编辑页面单独配置会员等级价格 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 11,
    "shop_id": 15,
    "title": "至尊会员",
    "level": 5,
    "rate": 60,
    "status": 1,
    "created_at": "2024-05-24 13:59:18",
    "updated_at": "2026-03-30 16:56:01"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的会员等级完整数据 |
| `data.id` | int | 会员等级 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [会员等级-详细](./info.md) 的 data 字段一致。

## 注意

1. `status`、`title`、`level`、`rate` 均为必填。
2. **rate 折扣比率说明**：填写 80 相当于打八折（前台价格 = 商品价格 × 80%）；不想打折填 100。不同的会员等级可以设置不同的折扣比率。
3. **商品自定义价格优先级**：如果商品编辑设置了会员等级自定义价格，前台将使用商品自定义的会员等级价格，而不使用这里设置的折扣比率。
4. **会员等级插件不支持 B2B 店铺**，仅适用于 B2C 店铺。
5. 更新时建议先通过 [会员等级-详细](./info.md) 获取会员等级完整数据，在此基础上修改后提交。
6. `level` 为必填参数；缺省提交时服务端返回异常（未做参数校验），请务必显式传值。
7. `rate` 取值范围为 `1`~`100`（服务端校验：传 `0` 或大于 `100` 均保存失败，返回错误码 `106701002`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-customervip/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "title": "至尊会员",
  "level": 5,
  "rate": 60,
  "id": 11
}'
```

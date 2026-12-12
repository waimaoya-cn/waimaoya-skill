# B2B询盘-保存配置

> 路径：`POST /api/skill/shopb2b/set`
> 保存/更新 B2B 店铺询盘功能的配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `show_price` | int | 是 | 前台商城是否显示商品价格：`1` 展示，`2` 不展示 |
| `inquire_phone_status` | int | 是 | 询价表单电话字段显示类型：`1` 必填，`2` 选填，`3` 隐藏（表单不显示电话输入框） |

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
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. `show_price = 2`（不展示价格）时，前台商城商品价格栏隐藏，适合纯询盘模式
2. `inquire_phone_status = 3` 时表单完全隐藏电话栏，顾客无需填写电话即可提交询价
3. `inquire_phone_status` 缺省或非法时接口会使用默认值 2（选填），提交时请显式传全部字段

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/shopb2b/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"show_price":2,"inquire_phone_status":2}'
```

## 补充说明（实测/建议）
1. **先 get 再 set**：set 为**全量覆盖**，漏传字段不会报错而是被**静默重置为默认值**（实测：只传 `show_price` 会把 `inquire_phone_status` 重置）。必须先用 [获取配置](./config-get.md) 拿到两个字段底本，改后一起提交。
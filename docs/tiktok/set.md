# tiktok-保存配置

> 路径：`POST /api/skill/addons-tiktok/set`
> 保存 tiktok 像素配置（开启状态、开发者模式、像素 ID）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | tiktok 开启状态：1开启，2关闭 |
| `pix_id` | string | 是 | 像素（Pixel ID） |
| `dev_mode` | int | 是 | 开发者模式：1开启，2关闭 |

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
1. `status`、`pix_id`、`dev_mode` 均为必填。
2. 开启后（`status=1`），WaiMaoYa 集成 tiktok 像素，加载 tiktok 的 js，将事件发送给 tiktok（如加入购物车、创建订单、订单结账、订单添加支付方式、订单支付成功等）。
3. `dev_mode` 为开发者模式，便于调试时使用。
4. **接口不校验参数**：缺字段不会报错，但请注意以下行为：
   - `status` 未提交时会被**强制设置为 2（关闭）**（默认值非空，会覆盖原值）；
   - `pix_id`、`dev_mode` 未提交时保持原值（空值不覆盖已有配置）；
   - 字段类型不校验，`status`/`dev_mode` 传字符串、`pix_id` 传数字都会原样保存，建议按上述类型提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-tiktok/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "pix_id": "CF111H3C77UCCRP8R550",
  "dev_mode": 1
}'
```

## 补充说明（实测/建议）
1. 字段类型不校验，`status`/`dev_mode` 传字符串、`pix_id` 传数字都会原样保存，建议按上述类型提交。
2. **部分字段语义（实测确认）**：`status` 未提交时强制置 2（**覆盖原值**，空 body `{}` 也会触发）；`pix_id`、`dev_mode` 未提交或传**空串**时保留原值（空值不覆盖）。
3. **类型不校验（实测确认）**：status/dev_mode 传字符串、pix_id 传数字都会原样保存，建议按规范类型提交。
4. 建议完整提交三个字段；开启后自动加载 tiktok js 打点。
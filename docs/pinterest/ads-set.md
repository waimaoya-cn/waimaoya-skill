# pinterest-保存配置

> 路径：`POST /api/skill/addons-pinterest/ads-set`
> 保存 pinterest 广告配置（开启状态、Pinterest Tag ID）。两个参数均必填。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | pinterest 开启状态：1开启，2关闭 |
| `tag_id` | string | 是 | Pinterest Tag ID |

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
1. `status`、`tag_id` 均为必填；`status` 缺省提交时插件将被关闭（置为 2）。
2. `tag_id` 为 Pinterest Tag ID，获取方式见 [插件：pinterest](../pinterest.md) 的"获取 Pinterest Tag Id"章节（通过 Pinterest 商家后台 ads → conversions → tag manager 安装后获取）。
3. 开启后（`status=1`），WaiMaoYa 会对 B2C 独立站的广告目标进行 Js 打点：产品详情页面（PageVisit）、加入购物车事件（AddToCart）、订单支付成功页面（Checkout）。
4. pinterest 广告目前只支持 B2C 类型的店铺，不支持 B2B 类型的店铺。
5. 保存前建议先调用 [pinterest-获取配置](./ads-get.md) 获取当前配置，在此基础上修改后提交（获取配置与保存配置配对使用）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-pinterest/ads-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "tag_id": "2612429819107"
}'
```

## 补充说明（实测/建议）
1. 保存前建议先调用 [pinterest-获取配置](./ads-get.md) 获取当前配置，在此基础上修改后提交（获取配置与保存配置配对使用）。
2. **按字段语义（实测）**：缺 `status` → 置默认 2（关闭）；缺 `tag_id` → 保留原值。建议完整提交。
# 消息通知-短信配置-保存

> 路径：`POST /api/skill/addons-notice/sms-set`
> 保存/更新店铺阿里云短信配置信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 短信功能开关：`1` 开启，`2` 关闭 |
| `force_use_admin` | int | 是 | 配置模式：`1` 托管配置（使用服务端后台配置），`2` 独立配置 |
| `key_id` | string | 条件 | 阿里云短信 Access Key ID。`force_use_admin = 2` 时必填，否则选填 |
| `key_secret` | string | 条件 | 阿里云短信 Access Key Secret。`force_use_admin = 2` 时必填，否则选填 |

> 当 `force_use_admin = 2`（独立配置）时，`key_id` 和 `key_secret` 必须填写阿里云短信服务的有效凭证。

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
1. `force_use_admin = 1`（托管配置）时，无需提交 `key_id` / `key_secret`
2. `force_use_admin = 2`（独立配置）时，`key_id` 和 `key_secret` 必填，且需使用真实的阿里云短信凭证（非脱敏值）
3. 保存成功后再次获取时，`key_secret` 会显示脱敏值

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/sms-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status":1,"key_id":"LTAI5t9H********N9WGgJ55","key_secret":"sA61ZXwS**************cz0oeetQ","force_use_admin":2}'
```

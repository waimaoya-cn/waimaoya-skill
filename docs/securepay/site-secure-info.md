# 网站安全-详细

> 路径：`GET /api/skill/addons-securepay/site-secure-info?id={id}`
> 获取网站安全某页面配置的详细信息（独立详情接口，按 `id` 返回单条配置）。`id` 需先从 [网站安全-列表](./site-secure-list.md) 获取。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 配置 ID，需先从 [网站安全-列表](./site-secure-list.md) 获取 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 6,
    "shop_id": 15,
    "status": 1,
    "page_type": "account",
    "client_type": [2, 1],
    "title": [
      {
        "title": "SECURE LOGIN",
        "description": "Issue-Free",
        "lang_params": {
          "title": {
            "fi": "TURVALLISUUS",
            "ja": "安全なロゴ",
            "lo": "ມອບ ຫມາຍ ເຖິງ",
            "cn": "安全登录",
            "id": "Masuk aman",
            "sv": "SÄKERHETSLOG",
            "pl": "BEZPIECZNA LOGIN",
            "en": "SECURE LOGIN"
          },
          "description": []
        }
      },
      {
        "title": "SECURE SINGUP",
        "description": "Checkout",
        "lang_params": {
          "title": {
            "fi": "TURVALLISUUS",
            "ja": "安全なシンク",
            "lo": "SINGUPS SECURE SINGUPS",
            "cn": "安全SINGUP",
            "id": "SINGUP aman",
            "sv": "SÄKERHET",
            "pl": "SECURE SINGUP",
            "en": "SECURE SINGUP"
          },
          "description": []
        }
      },
      {
        "title": "$10K",
        "description": "ID Protect",
        "lang_params": {
          "title": [],
          "description": []
        }
      }
    ],
    "created_at": "2023-12-07 09:13:11",
    "updated_at": "2025-10-31 15:59:22"
  },
  "message": "success"
}
```

## 返回字段

返回 `data` 为**单条配置对象**（按 `id` 精确返回，非列表）。

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 配置详情（单条对象） |
| `data.id` | int | 配置 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.page_type` | string | 页面类型：all、product、cart、checkout、account |
| `data.client_type` | array | 显示端口：1 PC 端，2 移动端，3 平板端 |
| `data.title` | object/array | 安全文案，数据结构随 page_type 变化（详见 [网站安全-列表](./site-secure-list.md) 的 title 字段说明） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. **必须先访问 [网站安全-列表](./site-secure-list.md) 得到 id，然后再调用本接口获取详情信息。**
2. 本接口为**独立详情接口**（`site-secure-info?id={id}`），与 [网站安全-列表](./site-secure-list.md) 是不同接口；列表接口的 `id` 参数不生效（始终返回全部配置）。
3. `title` 字段结构随 `page_type` 变化（account/product 为数组，每个元素含 title、description、lang_params；cart/checkout/all 为对象），详见 [网站安全-列表](./site-secure-list.md) 的 title 字段说明。
4. 编辑时，建议先调用本接口获取完整数据，修改后再通过 [网站安全-保存](./site-secure-save.md) 接口提交。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/site-secure-info?id=6' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

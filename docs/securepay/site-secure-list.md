# 网站安全-列表

> 路径：`GET /api/skill/addons-securepay/site-secure-list`
> 获取网站安全各页面的安全配置列表（每个页面对应一条配置，含 id，后续保存需使用）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

> 接口传 `id` 参数不生效，无论传什么值都返回全部配置；获取单条详情请使用独立的 [网站安全-详细](./site-secure-info.md) 接口（`site-secure-info?id=`）。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
                "lo": "ໂປຣແກຣມ",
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
      {
        "id": 5,
        "shop_id": 15,
        "status": 1,
        "page_type": "all",
        "client_type": [2, 3, 1],
        "title": {
          "name": "CERTIFIED SECURE",
          "lang_params": {
            "fi": "LIITE II",
            "ja": "認定済みの安全",
            "lo": "ມອບ ຫມາຍ ເຖິງ",
            "cn": "经认证的安全",
            "id": "Bersertifikat aman",
            "sv": "CERTIFICERAD PERSONER",
            "pl": "BEZPIECZEŃSTWO CERTYFIKOWANE",
            "en": "CERTIFIED SECURE"
          }
        },
        "created_at": "2023-11-02 09:10:16",
        "updated_at": "2025-10-31 15:58:44"
      },
      {
        "id": 4,
        "shop_id": 15,
        "status": 1,
        "page_type": "checkout",
        "client_type": [1, 3, 2],
        "title": {
          "name": "SECURE PAYMENT",
          "lang_params": {
            "cn": "安全支付"
          }
        },
        "created_at": "2023-11-02 09:10:16",
        "updated_at": "2025-11-12 02:14:25"
      },
      {
        "id": 3,
        "shop_id": 15,
        "status": 1,
        "page_type": "cart",
        "client_type": [1, 2, 3],
        "title": {
          "name": "SECURE CHECKOUT",
          "lang_params": {
            "fi": "TURVALLISUUS",
            "ja": "安全なチェックアウト",
            "lo": "ມອບ ຫມາຍງ",
            "cn": "安全结帐",
            "id": "Pemeriksaan aman",
            "sv": "SÄKERT",
            "pl": "SECURE CHECKOUT",
            "en": "SECURE CHECKOUT"
          }
        },
        "created_at": "2023-11-02 09:10:16",
        "updated_at": "2025-10-31 15:59:15"
      },
      {
        "id": 2,
        "shop_id": 15,
        "status": 1,
        "page_type": "product",
        "client_type": [3, 1, 2],
        "title": [
          {
            "title": "99%",
            "description": "Issue-Free",
            "lang_params": {
              "title": [],
              "description": {
                "fi": "Liikkeetöntä",
                "ja": "発行なし",
                "lo": "Issue-Free",
                "cn": "无问题",
                "id": "Bebas masalah",
                "sv": "Utgivningsfri",
                "pl": "Bez emisji",
                "en": "Issue-Free"
              }
            }
          },
          {
            "title": "Secure",
            "description": "Checkout",
            "lang_params": {
              "title": {
                "fi": "Turvallinen",
                "ja": "安全",
                "lo": "ສຸພາບ",
                "cn": "安全",
                "id": "Aman",
                "sv": "Säkert",
                "pl": "Zabezpiecz",
                "en": "Secure"
              },
              "description": {
                "ja": "チェックアウト",
                "cn": "结帐",
                "id": "Checkout",
                "pl": "Kasa",
                "en": "Checkout"
              }
            }
          },
          {
            "title": "$10K",
            "description": "ID Protect",
            "lang_params": {
              "title": [],
              "description": {
                "fi": "ID- suojaus",
                "ja": "ID保護",
                "cn": "ID保护",
                "id": "Pelindung ID",
                "pl": "ID Protect",
                "en": "ID Protect"
              }
            }
          }
        ],
        "created_at": "2023-11-02 09:10:16",
        "updated_at": "2025-10-31 15:59:23"
      }
    ],
    "total": 5,
    "pageSize": 20,
    "totalPage": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.list` | array | 网站安全配置列表（每个页面对应一条） |
| `data.list[].id` | int | 配置 ID（保存时必填） |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].page_type` | string | 页面类型：all（所有页面）、product（商品详情页）、cart（购物车）、checkout（结账）、account（登录注册） |
| `data.list[].client_type` | array | 显示端口：1 PC 端，2 移动端，3 平板端 |
| `data.list[].title` | object/array | 安全文案，**数据结构随 page_type 变化**（详见下方说明） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

### title 字段结构（随 page_type 变化）

**1. page_type 为 `account`（登录注册页）或 `product`（商品详情页）**：title 为**数组**（1~3 个元素），每个元素包含：

| 字段 | 类型 | 说明 |
|------|------|------|
| `title` | string | 文案标题（如 SECURE LOGIN、99%、Secure） |
| `description` | string | 文案描述（如 Issue-Free、Checkout、ID Protect） |
| `lang_params` | object | 多语言参数：`title`（标题多语言）+ `description`（描述多语言） |

> account 与 product 的 title 结构一致：均为数组（1~3 个元素），每个元素含 title、description、lang_params。

**2. page_type 为 `all`、`cart`、`checkout`（单文案页面）**：title 为**对象**，包含：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 标题文案 |
| `lang_params` | object | 多语言参数 |

> 多语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 注意

1. 每个页面（all/product/cart/checkout/account）对应一条配置，可通过 `page_type` 区分。
2. 获取单条详细或编辑前获取数据，使用独立的 [网站安全-详细](./site-secure-info.md) 接口（`site-secure-info?id=`）；本列表接口传 `id` 参数不生效（始终返回全部配置）。
3. 保存配置使用 [网站安全-保存](./site-secure-save.md) 接口（**只更新不创建，id 必填**）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/site-secure-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

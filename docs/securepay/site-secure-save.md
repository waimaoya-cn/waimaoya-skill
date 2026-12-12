# 网站安全-保存

> 路径：`POST /api/skill/addons-securepay/site-secure-save`
> 保存网站安全各页面的安全文案配置。**本接口比较特殊：不支持创建，只可以更新，因此参数 id 必填。**

## 请求参数

| 参数 | 类型 | 必填 | 说明 | 示例值 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | integer | 是 | 配置方案的 ID（先通过列表接口获取） | 6 |
| `status` | integer | 是 | 方案状态：1开启，2关闭 | 1 |
| `page_type` | string | 是 | 页面类型，决定 title 字段的结构和前端显示位置：product（商品详情页）、account（登录注册）、cart（购物车）、checkout（结账）、all（所有页面） | account |
| `client_type` | array[integer] | 是 | 支持的客户端设备类型（多选）：1 PC 端，2 移动端，3 平板 | [1, 2] |
| `title` | object / array | 是 | **核心字段**，标题与文案内容，数据结构根据 page_type 而变化（详见下方说明） | - |

> **字段边界**：本接口请求参数**仅接受** `id`、`status`、`page_type`、`client_type`、`title` 这 5 个字段，其他字段会被忽略/清除。返回数据中的 `shop_id`、`created_at`、`updated_at` 等为后端自动带出，**不可作为请求参数提交**。

## title 字段结构详解

`title` 字段是该配置的核心，其数据结构根据 `page_type` 字段的值分为三种情况。

### 1. page_type 为 account（登录注册页）

此时 `title` 是**数组**（1~3 个元素），对应登录框、注册框等认证点的描述，每个元素含 `title`、`description`、`lang_params`；结构与 page_type 为 product 时一致。

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title[i].title` | string | 是 | 认证点标题，如 "SECURE LOGIN"、"SECURE SINGUP" |
| `title[i].description` | string | 是 | 认证点描述，如 "Issue-Free"、"Checkout" |
| `title[i].lang_params` | object | 是 | 多语言参数：`title`（标题多语言）+ `description`（描述多语言） |

```json
{
  "page_type": "account",
  "title": [
    { "title": "SECURE LOGIN", "description": "Issue-Free", "lang_params": {} },
    { "title": "SECURE SINGUP", "description": "Checkout", "lang_params": {} },
    { "title": "$10K", "description": "ID Protect", "lang_params": {} }
  ]
}
```

### 2. page_type 为 product（商品详情页）

此时 `title` 是**数组**，可以包含 **1~3 个元素**（最多 3 个，由前端控制），每个元素代表一个安全认证点。

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title[i].title` | string | 是 | 认证点的标题，例如 "99%"、"Secure" |
| `title[i].description` | string | 是 | 认证点的描述，例如 "Issue-Free"、"Checkout" |
| `title[i].lang_params` | object | 是 | 该标题和描述的多语言参数 |

```json
{
  "page_type": "product",
  "title": [
    { "title": "99%", "description": "Issue-Free", "lang_params": {} },
    { "title": "Secure", "description": "Checkout", "lang_params": {} },
    { "title": "$10K", "description": "ID Protect", "lang_params": {} }
  ]
}
```

### 3. page_type 为 cart、checkout、all（其他单文案页面）

此时 `title` 是**对象**，包含一个简单的名称和多语言参数。

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title.name` | string | 是 | 标题文案 |
| `title.lang_params` | object | 是 | 该文案的多语言参数 |

```json
{
  "page_type": "checkout",
  "title": { "name": "SECURE CHECKOUT", "lang_params": {} }
}
```

> 多语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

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
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的配置数据（与提交内容一致） |
| `message` | string | 提示信息 |

## 注意

1. **本接口比较特殊，不支持创建，只可以更新**，因此参数 `id` 必填。需要先通过 [网站安全-列表](./site-secure-list.md) 获取 id，然后再进行保存。
2. 建议先通过 [网站安全-详细](./site-secure-info.md) 获取完整数据，修改后再提交，避免遗漏字段。
3. `title` 字段结构随 `page_type` 变化：account/product 为数组，cart/checkout/all 为对象（详见上方"title 字段结构详解"）。
4. `page_type` 必填，可选值：product、account、cart、checkout、all；缺省或传非法值时接口返回错误码 `105300002`（page type error）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-securepay/site-secure-save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 6,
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
  ]
}'
```

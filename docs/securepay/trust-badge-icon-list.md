# 信任徽章-icon图标列表

> 路径：`GET /api/skill/addons-securepay/get-trust-badge-icon-list`
> 获取信任徽章可选的图标列表（按分类返回），用于保存信任徽章时选择图标。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "pay_common": [
      "/system/payment/visa.svg",
      "/system/payment/mastercard.svg",
      "/system/payment/amex.svg",
      "/system/payment/discover.svg",
      "/system/payment/diners.svg",
      "/system/payment/jcb.svg"
    ],
    "pay_related": [
      "/system/payment2/alipay.svg",
      "/system/payment2/American_express.svg",
      "/system/payment2/apply_pay.svg",
      "/system/payment2/Bancontact.svg",
      "/system/payment2/bc.svg",
      "/system/payment2/bitcoin.svg",
      "/system/payment2/bitcoin_cash.svg",
      "/system/payment2/boleto.svg",
      "/system/payment2/citadele.svg"
    ],
    "pay_local": [
      "/system/payssion/e79c2c5ba7e0bf023b9e4dfb78fce826.svg",
      "/system/payssion/card_kw.svg",
      "/system/payssion/applepay_kw.svg",
      "/system/payssion/2682c0d4a9f305aa65f668c5e5afd129.svg",
      "/system/payssion/applepay_ae.svg",
      "/system/payssion/c43aaea0bc5b7964f7295e5d00745707.svg",
      "/system/payssion/applepay_om.svg"
    ],
    "platform": [
      "/system/platform_third/4PX.svg",
      "/system/platform_third/24-7support.svg",
      "/system/platform_third/100percentgenuine.svg",
      "/system/platform_third/100percentqualityguarantee.svg",
      "/system/platform_third/100percentriskfree.svg",
      "/system/platform_third/100percentsatisfaction.svg",
      "/system/platform_third/authorizeddealer2.svg"
    ],
    "secure": [
      "/system/secure/AES_256.svg",
      "/system/secure/anquanbaohu.svg",
      "/system/secure/maikefei.svg",
      "/system/secure/SGSrenzheng.svg",
      "/system/secure/Site_lock.svg"
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 图标分类列表 |
| `data.pay_common` | array | 通用支付图标（visa/mastercard/amex 等） |
| `data.pay_related` | array | 相关支付图标（alipay/bitcoin/bancontact 等） |
| `data.pay_local` | array | 本地支付图标（payssion 系列，如 card_kw/applepay_kw 等；字符串数组，返回数量较多） |
| `data.platform` | array | 平台信任图标（4PX/24-7support/100percent 系列等） |
| `data.secure` | array | 安全认证图标（AES_256/anquanbaohu/SGSrenzheng 等） |
| `message` | string | 提示信息 |

## 注意

1. 返回的图标值均为**相对路径**（如 `/system/payment/visa.svg`），保存信任徽章时直接使用该值；前台展示时可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
2. 保存信任徽章时，`icon` 字段的值从本接口的分类列表中选取，参考 [信任徽章-保存](./trust-badge-save.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/get-trust-badge-icon-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

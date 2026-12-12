# Webhook（webhook）

> 分类：plugin ｜ 关键词：Webhook、Webhook网络钩子、基础设置、webhook订阅、订阅详情、网络钩子、Webhook推送、推送详情

> 店铺类型：B2C ｜ 类型：基础应用 ｜ addons_type=1

## 功能简介

Webhook网络钩子

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/webhook/setting` | 基础设置 |
| `/addons/webhook/list` | webhook订阅 |
| `/addons/webhook/info` | 订阅详情 |
| `/addons/webhook/detail` | 网络钩子 |
| `/addons/webhook/push` | Webhook推送 |
| `/addons/webhook/push-info` | 推送详情 |

## 操作步骤

### 说明

1.webhook, 也就是网络钩子，当系统进行一个事件操作进行触发，譬如：创建订单。当创建订单后，则调用一个远程的url，进行订单数据的推送。

2.waimaoya的webhook，是通过计划任务执行的，不是通过队列实现，计划任务周期性执行，15分钟执行一次，因此在理论上最大延迟15分钟。
如果您想执行的延迟性低一些，可以通过linux cron更改计划任务的执行频率（需要技术人员）。

3.webhook在理论上，可能会推送多次，因此，接收数据的api需要满足幂等性。（幂等性指的是，无论waimaoya的webhook推送多少次，对接接收方而言，和接收一次的效果是一样的，
并不会因为waimaoya推送多次而产生垃圾数据，或者数据错误）

4.webhook是可以和您的营销策略，数据同步等多个方面结合起来的，不过您需要有技术人员，从理论上讲，相当于将您的公司的系统，和waimaoya，通过网络钩子进行了勾连一起，进行了逻辑打通。

### 处理类型

- 前台商城，用户contacts留言，则会触发

### contacts，推送的json数据格式如下：

格式：`json`

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| customer_info            | 必须        |   array    | customer用户信息 |
| event_type         | 必须        |   int    | 事件类型：10.创建顾客  |
| event_note            | 必须        |   string    |  事件类型：10.创建顾客：customer_created  |
| access_key    |  选填       |   string    | 验签部分的字符串。为了安全，您可以进行验签，详细参看：Webhook-验签 |

```
{
    "event_type": 11,
    "event_note": "customer_contacts",
    "customer_info": {
        "id": 297,
        "status": 3,
        "name": "Terry zhao",
        "email": "customer@example.com",
        "telephone": "+8618688889999",
        "comment": "xxxxxxxxxxxxxx",
        "created_at": "2024-01-30 06:42:29",
        "updated_at": "2024-01-30 06:42:29"
    },
    "access_key": "e19425d98d72034e55b4780632a585084027f4422100f10c88e6375f6fd0be41"
}
```

### 订单处理类型

- 创建顾客：前台商城，用户注册账户，newsletter订阅，以及订单创建用户，都会触发。

### 订单，推送的json数据格式如下：

格式：`json`

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| customer_info            | 必须        |   array    | customer用户信息 |
| event_type         | 必须        |   int    | 事件类型：10.创建顾客  |
| event_note            | 必须        |   string    |  事件类型：10.创建顾客：customer_created  |
| access_key    |  选填       |   string    | 验签部分的字符串。为了安全，您可以进行验签，详细参看：Webhook-验签 |

```
{
    "event_type": 10,
    "event_note": "customer_created",
    "customer_info": {
        "id": 297,
        "email": "customer@example.com",
        "first_name": "",
        "last_name": "",
        "status": 3,
        "created_at": "2024-01-30 06:42:29",
        "updated_at": "2024-01-30 06:42:29",
        "note": "",
        "phone": "",
        "shop_id": 15,
        "accepts_marketing": 1,
        "register_type": 1,
        "order_count": 0,
        "order_amount": "0.00",
        "first_ordered_at": 0,
        "order_product_count": 0
    },
    "customer_register_type": "newsletter",
    "access_key": "e19425d98d72034e55b4780632a585084027f4422100f10c88e6375f6fd0be41"
}
```

### 处理类型

- 顾客询盘：前台商城，商品详情页，开启B2C询盘插件后，顾客点击询盘按钮，发起询盘就会触发。

### 订单，推送的json数据格式如下：

格式：`json`

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| customer_info            | 必须        |   array    | customer用户信息 |
| event_type         | 必须        |   int    | 事件类型：10.创建顾客  |
| event_note            | 必须        |   string    |  事件类型：10.创建顾客：customer_created  |
| access_key    |  选填       |   string    | 验签部分的字符串。为了安全，您可以进行验签，详细参看：Webhook-验签 |

```
{
    "event_type": 12,
    "event_note": "customer_b2c_inquire",
    "inquire_info": {
        "id": 29,
        "shop_id": 15,
        "status": 1,
        "customer_id": 0,
        "product_ids": [
            144
        ],
        "name": "Terry zhao",
        "email": "customer@example.com",
        "phone": "32132",
        "message": "xxxxxxxxxxxxxxxxxxxxxxxxx",
        "remark": "",
        "created_at": "2025-02-10 14:10:29",
        "updated_at": "2025-02-10 14:10:29",
        "is_deleted": 2,
        "deleted_at": 0,
        "products": {
                "id": 144,
                "shop_id": 15,
                "handle": "waimaoya-waimaoya-denim-jacket",
                "title": "waimaoya waimaoya Denim Jacket",
                "type": 2,
                "created_at": "2022-11-07 07:23:53",
                "updated_at": "2025-01-16 03:36:27",
                "status": 1,
                "qty": -10,
                "image": {
                    "id": 463,
                    "product_id": 144,
                    "src": "\/common\/15\/image\/2022\/11\/07\/96590355f9322d7b2a038ebf66bc9944.webp",

…（完整内容见源文档）

### 说明

> webhook的事件，指的是waimaoya系统执行的某个操作，譬如：创建订单，订单支付，商品创建等

### 事件类型

一：事件类型列表

| 事件-值        |  事件含义    |
| :----------------| :-----     |
| 1    | 订单创建        |
| 101    | 订单保存收货地址        |
| 102    | 订单保存货运方式        |
| 2    | 订单发起支付        |
| 3    | 订单支付失败        |
| 4    | 订单支付成功        |
| 5    | 订单取消        |
| 6    | 订单发货        |
| 7    | 商品创建        |
| 8    | 商品更新        |
| 9    | 商品删除        |
| 10    | 创建顾客        |

二：事件类型-post参数

waimaoya推送数据，都是同一个url，通过post参数的事件类型的值，来区分发送的数据是触发的那种事件类型

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| event_type         | 必须        |   int    | 事件类型：1.订单创建 ，101.订单保存收货地址, 102.订单保存货运方式, 2.订单发起支付，3.订单支付失败，4.订单支付成功，5.订单取消，6.订单发货， 7.商品创建， 8.商品更新，9.商品删除， 10. 创建顾客 |
| event_note            | 必须        |   string    |  事件类型字符串：1.订单创建：order_create ，2.订单发起支付：order_payment_begin，3.订单支付失败：order_payment_fail，4.订单支付成功：order_payment_success，5.订单取消：order_canceled  |

您可以通过post参数数组的 `event_type`来判定发送的是什么数据类型，然后进行数据处理，返回数据

三：数据返回

接收数据的第三方系统api，接收数据，处理数据完成后，需要返回数据，告知waimaoya数据处理完成，然后waimaoya就不会继续进行数据的推送（如果不返回数据，
waimaoya将认为该推送失败，将会继续推送，直至达到最大推送次数）

数据返回的格式，必须是json格式，格式如下：

```
{
    "code":200,
    "message":"success"
}
```

如果不按照该格式进行数据返回，系统将判定处理失败，将会继续推送，直至达到最大推送次数

### 配置

一.商家端后台，进入webhook，将配置开启

二：创建webhook

1.webhook列表，点击按钮创建webhook

2.编辑webhook，保存

3.绑定事件类型

到这里webhook就创建完成了，您需要在您的第三方系统（webhook里面设置的接收推送的地址）开发对应的api，用于接收数据

三：webhook推送

当您创建webhook后，譬如：绑定了订单创建这个事件，那么当前台商城创建订单，将会进行数据的推送，在这里将会产生一条推送记录

您可以点击详情，查看推送的详细信息，以及推送日志

### 订单处理类型

- 订单创建：前台商城：购物车创建订单，通过buy it now创建订单，paypal快捷支付创建订单。商家后台：订单管理创建订单。
- 订单发起支付：前台商城订单结账完成，进行订单支付发起
- 订单支付失败：订单发起支付后，支付失败
- 订单支付成功：支付成功
- 订单取消：订单被取消

### 订单，推送的json数据格式如下：

格式：`json`

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| order_info            | 必须        |   array    | 订单信息 |
| event_type         | 必须        |   int    | 事件类型：1.订单创建 ，101.订单保存收货地址(address), 102.订单保存货运方式(shipping method)     2.订单发起支付，3.订单支付失败，4.订单支付成功，5.订单取消  |
| event_note            | 必须        |   string    |  事件类型字符串：1.订单创建：order_create ，101.订单保存收货地址:order_address, 102: 订单保存货运方式:order_shipping_method,  2.订单发起支付：order_payment_begin，3.订单支付失败：order_payment_fail，4.订单支付成功：order_payment_success，5.订单取消：order_canceled  |
| access_key    |  选填       |   string    | 验签部分的字符串。为了安全，您可以进行验签，详细参看：[Webhook-验签 |

```
{
    "order_info": {
        "id": 2950,
        "shop_id": 15,
        "order_number": "C130845039060608",
        "client_type": 1,
        "order_status": 2,
        "payment_status": 2,
        "fulfillment_status": 1,
        "checkout_type": 2,
        "lang_code": "en",
        "items_count": 1,
        "gram": "0.00",
        "currency_code": "EUR",
        "base_currency_code": "USD",
        "order_to_base_rate": "0.94",
        "curr_subtotal": "108.10",
        "base_subtotal": "115.00",
        "base_tax": "0.00",
        "curr_tax": "0.00",
        "curr_shipping_total": "2.82",
        "base_shipping_total": "3.00",
        "curr_subtotal_with_discount": "0.00",
        "base_subtotal_with_discount": "0.00",
        "curr_grand_total": "110.92",

…（完整内容见源文档）

### 说明

在商家端后台，添加webhook订阅的时候，会有一个是否验签的选项，您开启后，并生成了secretKey密钥，那么在推送数据的时候，将会出现一个access_key.
也就是签名。

签名是为了安全，对于waimaoya推送的数据，接收方先进行签名的验证，验证通过后，在继续其他的数据的处理，因为在理论上，知道您的推送地址的任何人都可以推送数据到
您的接收地址url。但是在实际操作中，这种情况很少发生，因此，为了省劲，您不进行验签也没啥大问题（可以将您的接收数据的url用的长一点），这个看您对数据安全的衡量。

签名的本质：就是waimaoya这边通过一个算法逻辑，将发送的post数据和密钥通过算法得到一个字符串，这个字符串就是签名字符串。
发送到第三方系统后，第三方系统本地也保存了一份相同的密钥字符串，第三方系统使用相同的算法，通过接收的post数组和密钥得到一个字符串。
将计算得到的签名字符串，和post发送的签名字符串进行核对，如果字符串一致，则验签通过，否则验签失败。
大多数的支付方式发送webhook消息（譬如：订单支付成功，订单支付失败等），都会加入签名机制，用于验证发送数据的安全性。

### 验签步骤逻辑：

1.waimaoya会请求第三方系统的url，post请求，会发送一个post参数数组。为了容易表述，我们将post参数数组赋值到变量`$postParams`

2.从post参数中得到waimaoya发送的签名字符串: `$postParams['access_key']`  （也就是post数组，数组key为`access_key`就是系统发送的签名字符串）

然后我们需要通过逻辑计算出来一个签名，然后和post参数中传递的签名进行字符串对比，如果一致则验签通过，如果不一致则验签失败。

3.计算签名

3.1waimaoya系统中创建webhook后，会生成一个密钥，您需要将密钥保存到第三方系统中，用于验签。

3.2计算签名函数（通过下面的php代码部分可以看到该函数的逻辑逻辑）

```
getSignKey($postParams, $secret_key)
```

- $postParams 是post数组
- $secret_key是私钥字符串

3.3通过调用函数`getSignKey()`来得到签名，然后核验计算出来的签名和系统发送的签名是否一致即可
- 字符串一致，验签通过
- 字符串不一致，验签失败

### 签名原理

webhook，本质是一个post类型的api请求，发送一个post数组参数。为了容易表述，我们将post参数数组赋值到变量`$postParams`

1.我们通过一个封装函数，进行签名的生成，再这个函数里面，将密钥加入`$postParams`， 数组key为`'secret_key'`, 譬如php代码： `$postParams['secret_key'] = $secretKey;` （$secretKey是密钥字符串）

2.将推送的post数组，进行排序， 对数组根据键名升序排序

3.将排序后的数组，转换成json格式的字符串

4.进行sha256哈希加密处理，返回的字符串就是签名

到这里，通过计算就得到签名字符串了。

### php示例代码

```
/**
 * 得到签名
 * @param $params
 * @param $secretKey
 * @return mixed
 * @author Terry
 */
public static function getSignKey(array $params, $secretKey)
{
    if (isset($params['access_key'])) {
        // 如果存在key：access_key，则该字段不参与签名，因为这个字段是签名
        unset($params['access_key']);
    }
    // 加入私钥（本地存储）
    $params['secret_key'] = $secretKey;
    $params = self::paraFilter($params);
    $params = self::argSort($params);
    $params = json_encode($params);

    return hash('sha256', $params);
}

public static function paraFilter($para)
{
    $para_filter = array ();
    foreach ($para as $key=>$va) {
        $para_filter [$key] = $para [$key];
    }
    return $para_filter;
}

public static function argSort($para)
{
    ksort ( $para );
    reset ( $para );
    return $para;
}
```

调用：

```
getSignKey($postParams, $secret_key)
```

- $postParams 是post数组
- $secret_key是私钥字符串

### 订单处理类型

- 订单发货：已支付订单，进行订单发货，填写物流公司和物流单号，进行发货后触发推送

### 订单，推送的json数据格式如下：

格式：`json`

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| order_info            | 必须        |   array    | 订单信息 |
| event_type         | 必须        |   int    | 事件类型：6.订单发货  |
| event_note            | 必须        |   string    |  事件类型字符串：6.订单发货：order_shipped  |
| access_key    |  选填       |   string    | 验签部分的字符串。为了安全，您可以进行验签，详细参看：Webhook-验签 |
| ship_info > ship_items         | 必须        |   array    | 订单发货包裹详细 |
| ship_info > tracking_number         | 必须        |   string    | 运单号  |
| ship_info > tracking_company_name         | 必须        |   string    | 物流公司名称  |

```
{
    "event_type": 6,
    "event_note": "order_shipped",
    "order_info": {
        "id": 2938,
        "shop_id": 15,
        "order_number": "C124612307701817",
        "client_type": 1,
        "order_status": 2,
        "payment_status": 3,
        "fulfillment_status": 5,
        "checkout_type": 2,
        "lang_code": "cn",
        "items_count": 1,
        "gram": "130.00",
        "currency_code": "USD",
        "base_currency_code": "USD",
        "order_to_base_rate": "1.00",
        "curr_subtotal": "120.00",
        "base_subtotal": "120.00",
        "base_tax": "0.00",
        "curr_tax": "0.00",
        "curr_shipping_total": "0.00",
        "base_shipping_total": "0.00",
        "curr_subtotal_with_discount": "0.00",
        "base_subtotal_with_discount": "0.00",
        "curr_grand_total": "120.00",

…（完整内容见源文档）

### 订单处理类型

- 商品创建：商家端后台，创建新商品，另外：通过excel，导入等其他方式创建商品也会触发
- 商品更新：商家端后台，更新商品数据，另外：通过excel，导入等其他方式更新商品也会触发
- 商品删除：商家端后台，将商品删除（加入回收站的时候触发）。

### 订单，推送的json数据格式如下：

格式：`json`

| 参数名称         | 是否必须    |  类型       |  描述        |
| :----------------| :----      | :----      | :----       |
| product_info            | 必须        |   array    | 商品信息，对于删除商品类型，对应的软删除（加入购物车）。如果在推送之前用户进行了硬删除，那么该字段将只返回id，其他的将无法返回（因为已经删除了） |
| event_type         | 必须        |   int    | 事件类型：7.商品创建 ，8.商品更新，9.商品删除  |
| event_note            | 必须        |   string    |  事件类型：7.商品创建：product_create ，8.商品更新：product_update，9.商品删除：product_delete  |
| access_key    |  选填       |   string    | 验签部分的字符串。为了安全，您可以进行验签，详细参看：Webhook-验签 |

```
{
    "event_type": 7,
    "event_note": "product_create",
    "product_info": {
        "id": 2096,
        "handle": "dfdasfds",
        "spu": "fdsafsd",
        "title": "dfdasfds",
        "status": 1,
        "availability": 1,
        "sub_title": "fdasfads",
        "body_html": "<p>dasfdsf<\/p>",
        "meta_title": "dfdasfds",
        "meta_keywords": "",
        "meta_description": "dasfdsf",
        "type": 1,
        "vendor": "",
        "qty": 23,
        "price": "34.00",
        "compare_at_price": "23.00",
        "sale_count": 0,
        "final_sale_count": 0,
        "updated_at": "2024-01-30 07:07:02",
        "inventory_police": 1,
        "inventory_police_type": 1,
        "variant_show_image": 3,
        "description_json_status": 2,
        "description_json": [],
        "params_json_status": 2,
        "params_json": [],
        "short_description_json": [],
        "wapVariants":

…（完整内容见源文档）

### WaiMaoYa Webhook

- 关于 Webhook
- 商家端后台-配置webhook
- Webhook-验签
- Webhook-事件类型
- Webhook-订单
- Webhook-订单发货
- Webhook-商品
- Webhook-创建顾客


## 常见问题

- 问题（可以将您的接收数据的url用的长一点），这个看您对数据安全的衡量。

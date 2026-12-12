# webhook (Webhook)

> 子文档目录：`docs/webhook/`。
> 插件：Addons webhook — 1. **webhook**，也就是网络钩子，当系统进行一个事件操作进行触发，譬如：创建订单。当创建订单后，则调用一个远程的 url，进行订单数据的推送。


## 关于 Webhook

1. **webhook**，也就是网络钩子，当系统进行一个事件操作进行触发，譬如：创建订单。当创建订单后，则调用一个远程的 url，进行订单数据的推送。
2. WaiMaoYa 的 webhook，是**通过计划任务执行的，不是通过队列实现**。计划任务周期性执行，15 分钟执行一次，因此在理论上最大延迟 15 分钟。如果您想执行的延迟性低一些，可以通过 linux cron 更改计划任务的执行频率（需要技术人员）。
3. webhook 在理论上，**可能会推送多次**，因此，接收数据的 api 需要满足**幂等性**。（幂等性指的是，无论 waimaoya 的 webhook 推送多少次，对接接收方而言，和接收一次的效果是一样的，并不会因为 waimaoya 推送多次而产生垃圾数据，或者数据错误）
4. webhook 是可以和您的营销策略、数据同步等多个方面结合起来的，不过您需要有技术人员。从理论上讲，相当于将您的公司的系统，和 waimaoya，通过网络钩子进行了勾连一起，进行了逻辑打通。

## 商家端后台-配置 webhook

1. 商家端后台，进入 webhook，将配置开启。
2. 创建 webhook：webhook 列表，点击按钮创建 webhook；编辑 webhook，保存；绑定事件类型。
3. 到这里 webhook 就创建完成了，您需要在您的第三方系统（webhook 里面设置的接收推送的地址）开发对应的 api，用于接收数据。

### webhook 推送

当您创建 webhook 后，譬如：绑定了订单创建这个事件，那么当前台商城创建订单，将会进行数据的推送，在这里将会产生一条推送记录。您可以点击详情，查看推送的详细信息，以及推送日志。

## Webhook-验签

在商家端后台，添加 webhook 订阅的时候，会有一个**是否验签**的选项，您开启后，并生成了 secretKey 密钥，那么在推送数据的时候，将会出现一个 `access_key`（签名）。

- **签名是为了安全**：对于 waimaoya 推送的数据，接收方先进行签名的验证，验证通过后，再继续其他的数据的处理。因为在理论上，知道您的推送地址的任何人都可以推送数据到您的接收地址 url。但是在实际操作中，这种情况很少发生，因此，为了省劲，您不进行验签也没啥大问题（可以将您的接收数据的 url 用的长一点），这个看您对数据安全的衡量。
- **签名的本质**：就是 waimaoya 这边通过一个算法逻辑，将发送的 post 数据和密钥通过算法得到一个字符串，这个字符串就是签名字符串。发送到第三方系统后，第三方系统本地也保存了一份相同的密钥字符串，第三方系统使用相同的算法，通过接收的 post 数组和密钥得到一个字符串。将计算得到的签名字符串，和 post 发送的签名字符串进行核对，如果字符串一致，则验签通过，否则验签失败。大多数的支付方式发送 webhook 消息（譬如：订单支付成功，订单支付失败等），都会加入签名机制，用于验证发送数据的安全性。

### 验签步骤逻辑

1. waimaoya 会请求第三方系统的 url，post 请求，会发送一个 post 参数数组。为了容易表述，我们将 post 参数数组赋值到变量 `$postParams`。
2. 从 post 参数中得到 waimaoya 发送的签名字符串：`$postParams['access_key']`（也就是 post 数组，数组 key 为 access_key 就是系统发送的签名字符串）。然后我们需要通过逻辑计算出来一个签名，然后和 post 参数中传递的签名进行字符串对比，如果一致则验签通过，如果不一致则验签失败。
3. 计算签名：
   1. waimaoya 系统中创建 webhook 后，会生成一个密钥，您需要将密钥保存到第三方系统中，用于验签。
   2. 计算签名函数（通过下面的 php 代码部分可以看到该函数的逻辑）：`getSignKey($postParams, $secret_key)`，`$postParams` 是 post 数组，`$secret_key` 是私钥字符串。
   3. 通过调用函数 `getSignKey()` 来得到签名，然后核验计算出来的签名和系统发送的签名是否一致即可：字符串一致，验签通过；字符串不一致，验签失败。

### 签名原理

webhook，本质是一个 post 类型的 api 请求，发送一个 post 数组参数。为了容易表述，我们将 post 参数数组赋值到变量 `$postParams`：

1. 我们通过一个封装函数，进行签名的生成，再这个函数里面，将密钥加入 `$postParams`，数组 key 为 `'secret_key'`，譬如 php 代码：`$postParams['secret_key'] = $secretKey;`（`$secretKey` 是密钥字符串）。
2. 将推送的 post 数组，进行排序，对数组根据键名升序排序。
3. 将排序后的数组，转换成 json 格式的字符串。
4. 进行 sha256 哈希加密处理，返回的字符串就是签名。

到这里，通过计算就得到签名字符串了。

## 接口列表

1. [webhook-获取配置](./webhook/get.md) — 获取插件配置
2. [webhook-保存配置](./webhook/set.md) — 保存插件配置
3. [webhook-订阅-列表](./webhook/list.md) — 分页获取 webhook 订阅列表
4. [webhook-订阅-详细](./webhook/info.md) — 获取单个 webhook 订阅详情（含绑定的事件类型）
5. [webhook-订阅-保存](./webhook/save.md) — 新增/更新 webhook 订阅
6. [webhook-订阅-删除](./webhook/delete.md) — 批量删除 webhook 订阅
7. [webhook-订阅-下拉条列表](./webhook/select-list.md) — 获取 webhook 订阅下拉条列表
8. [webhook-订阅-生成密钥](./webhook/generate-secret-key.md) — 生成 webhook 密钥（secret_key）
9. [webhook-订阅-事件类型下拉条](./webhook/event-type-select-list.md) — 获取 webhook 事件类型下拉条列表
10. [webhook-订阅-更新事件类型](./webhook/update-event-types.md) — 更新 webhook 绑定的事件类型
11. [webhook-推送-日志列表](./webhook/log-list.md) — 分页获取 webhook 推送日志列表
12. [webhook-推送-日志详细](./webhook/log-info.md) — 获取 webhook 推送日志详情


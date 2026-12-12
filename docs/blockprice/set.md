# 屏蔽价格-保存配置

> 路径：`POST /api/skill/addons-blockprice/set`
> 保存屏蔽价格插件的开启状态、屏蔽方式、商品列表描述显示状态及屏蔽后缺省文字配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 屏蔽价格插件开启状态，1开启，2关闭 |
| `type` | int | 是 | 屏蔽方式：1屏蔽价格，2登录后显示商品价格（不登录则屏蔽价格） |
| `list_desc_status` | int | 是 | 商品列表描述是否显示：1屏蔽，2不屏蔽（显示）。这里指的是前台商城，商品详情页，是否显示商品列表描述信息（前台商城商品详情页屏蔽「商品列表描述」配置） |
| `text` | object | 是 | 屏蔽后缺省文字，支持多语言，下面详细说明 |
| `name` | string | 否 | 屏蔽后缺省默认文字 |
| `lang_params` | object | 否 | 多语言翻译对象（如 en / ja / tw / it / de / fr）。店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取 |
| `color` | string | 否 | 文字颜色（如 rgba(230, 2, 226, 1)） |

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
| `data` | array | 返回数据，保存成功后为空数组 |
| `message` | string | 提示信息 |

## 注意
1. `status` 为插件开启状态：1 开启，2 关闭。
2. `type` 为屏蔽方式：1 屏蔽价格（无论用户是否登录账号，都无法查看商品的价格）；2 登录后显示商品价格（游客不显示价格，登录账号后显示价格）。为了更好的功能配合，您可以设置只有登录用户才可以下单。
3. `list_desc_status` 为前台商城商品详情页「商品列表描述」是否显示：1 屏蔽，2 不屏蔽（显示）。
4. `text` 为屏蔽价格后显示的缺省文字，支持多语言：`name` 为默认文字，`lang_params` 为多语言翻译，`color` 为文字颜色。
5. 保存配置后，刷新缓存，进入前台，即可看到商品的价格进行了隐藏。
6. 本接口为**全量更新**：建议先通过 [屏蔽价格-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-blockprice/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 2,
  "type": 1,
  "list_desc_status": 1,
  "text": {
    "name": "",
    "lang_params": {
      "en": "After logging in, you can view the price of goods",
      "ja": "ログイン後、商品価格を確認できます",
      "tw": "登錄後,可查看商品價格",
      "it": "Dopo aver effettuato l'accesso, è possibile visualizzare il prezzo delle merci",
      "de": "Nach dem Anmelden können Sie den Preis des Produkts überprüfen",
      "fr": "Voir les prix des produits après la connexion"
    },
    "color": "rgba(230, 2, 226, 1)"
  }
}'
```

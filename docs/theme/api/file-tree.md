# 模版装修-模板文件树-获取

> 路径：`GET /api/skill/theme-liquid/get-file-tree`
> 获取指定店铺模板的完整文件树。该文件结构和 Shopify 模板结构一致，系统模板支持二次开发，可在原始文件基础上修改以定制模板。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 店铺模板 ID。从 [店铺模版-列表](./shop-list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "tree": {
            "final_tree": {
                "assets": [
                    "base.css",
                    "base.js",
                    "header.css",
                    "header.js"
                ],
                "config": [
                    "settings_data.json",
                    "settings_schema.json"
                ],
                "layout": [
                    "theme.liquid",
                    "checkout.liquid"
                ],
                "locales": [
                    "site_lang_en.json",
                    "site_lang_cn.json"
                ],
                "sections": [
                    "header.liquid",
                    "footer.liquid",
                    "main-product.liquid"
                ],
                "snippets": [
                    "product-card-1.liquid",
                    "breadcrumb.liquid"
                ],
                "templates": [
                    "home.json",
                    "product.json",
                    "collection.json"
                ]
            },
             "develop_tree": {
                "sections": [
                    "2222.liquid",
                    "affiliate-apply.liquid"
                ]
            },
            "checkout_tree": {
                "assets": [
                    "checkout-button-payment.js",
                    "main-checkout-order.css"
                ],
                "config": [],
                "layout": [
                    "checkout.liquid"
                ],
                "locales": [],
                "sections": [
                    "main-checkout-order.liquid",
                    "main-checkout-payment.liquid"
                ],
                "snippets": [
                    "payment-method.liquid",
                    "shipping-method.liquid"
                ],
                "templates": [
                    "checkout.json",
                    "checkout_payment.json"
                ]
            }
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 文件树数据 |

## 附加表格（枚举/配置）

| 文件夹 | 类型 | 说明 |
|------|------|------|
| `assets` | array | JS 和 CSS 文件，前端静态资源 |
| `config` | array | 全局配置。`settings_schema.json` 为配置结构定义（schema），`settings_data.json` 为当前配置值（data） |
| `layout` | array | 总入口布局文件。`theme.liquid` 为常规页面入口，`checkout.liquid` 为订单结账页面入口 |
| `locales` | array | 多语言翻译文件。格式为 `site_lang_{lang_code}.json` |
| `sections` | array | 装修卡片对应的 section 文件。每个 `.liquid` 文件代表一个可拖拽的页面区块 |
| `snippets` | array | 小部件/代码片段。在 sections 中通过 include 引入，为可复用的公共组件 |
| `templates` | array | 页面装修的 JSON 配置文件。每个 `.json` 定义该页面使用的 section 组合。例如 `home.json` 为首页，`product.json` 为产品页 |

#### data → tree → final_tree

`final_tree` 是完整的模版文件树（包含原始文件和二次开发修改后的文件），包含以下文件夹：

| 文件夹 | 类型 | 说明 |
|------|------|------|
| `assets` | array | JS 和 CSS 文件，前端静态资源 |
| `config` | array | 全局配置。`settings_schema.json` 为配置结构定义（schema），`settings_data.json` 为当前配置值（data） |
| `layout` | array | 总入口布局文件。`theme.liquid` 为常规页面入口，`checkout.liquid` 为订单结账页面入口 |
| `locales` | array | 多语言翻译文件。格式为 `site_lang_{lang_code}.json` |
| `sections` | array | 装修卡片对应的 section 文件。每个 `.liquid` 文件代表一个可拖拽的页面区块 |
| `snippets` | array | 小部件/代码片段。在 sections 中通过 include 引入，为可复用的公共组件 |
| `templates` | array | 页面装修的 JSON 配置文件。每个 `.json` 定义该页面使用的 section 组合。例如 `home.json` 为首页，`product.json` 为产品页 |

#### data → tree → develop_tree

`develop_tree` 为二次开发的文件树，包含修改的系统模版文件以及新增的模版文件（通过 [模版装修-模板文件内容-保存](./file-content-save.md) 产生的文件）。只返回存在开发文件的文件夹分类（`assets`、`config`、`layout`、`locales`、`sections`、`snippets`；`templates` 分类不纳入），没有任何开发文件时为空对象 `{}`。

#### data → tree → checkout_tree

`checkout_tree` 为订单结账支付相关的模版文件树，包含结账页使用的布局、section、snippet、模板及静态资源，分类同 `final_tree`（`assets`、`config`、`layout`、`locales`、`sections`、`snippets`、`templates`），没有对应文件时为空数组。**该树中的文件与订单结账支付直接相关，除非特殊需求，否则不要改动其中的文件。**

## 文件类型说明

| 类型 | 后缀 | 说明 |
|------|------|------|
| Liquid 模板 | `.liquid` | 模板引擎文件，支持变量、条件判断、循环等 |
| JSON 配置 | `.json` | 页面/区块的配置数据文件 |
| CSS | `.css` | 样式文件 |
| JavaScript | `.js` | 脚本文件 |
| 图片 | `.png`、`.webp` 等 | 静态图片资源 |

## 注意
1. `theme_id` 从 [店铺模版-列表](./shop-list.md)  获取
2. 只有新架构模板（Liquid 模板）支持通过文件树进行二次开发
3. 获取文件树后，可通过文件读取/写入接口对模板进行定制修改
4. 各目录下的文件按字母顺序排列
5. `checkout_tree` 为订单结账支付相关的模版文件（结账页布局、支付/物流方式组件、结账模板等），与 `final_tree` 相互独立；该树中的文件与订单结账直接相关，除非特殊需求，否则不要改动

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/theme-liquid/get-file-tree?theme_id=832' \
--header 'skill-access-token: {your-skill-access-token}'
```

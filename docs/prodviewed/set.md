# 商品浏览记录-保存配置

> 路径：`POST /api/skill/addons-prodviewed/set`
> 保存「商品浏览记录」插件的配置信息。当顾客访问前台商城、访问多个商品详情页时，该功能会记录顾客访问的商品，用户可以通过该功能查看历史访问的商品的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件：商品浏览记录，开启状态，`1` 开启，`2` 关闭 |
| `view_type` | int | 是 | 商品浏览记录里面的商品，进行查看的方式（在商品浏览记录中点击商品，打开该商品页面的方式），`1` 当前浏览器窗口，`2` 浏览器新 tab 窗口 |
| `auto_play` | int | 是 | 商品自动轮播（商品浏览记录一次执行展示几个商品，可以通过左右切换的方式查看后面的商品），值：`1` 代表开启，`2` 关闭 |
| `button_type` | int | 是 | 按钮样式，`1` 代表图文，`2` 代表仅图标，`3` 代表仅文字 |
| `image_type` | int | 是 | 图标样式，目前有 5 种样式，值为：`1,2,3,4,5`，5 个数字分别代表不同的 5 种样式，填写这里的一个数字即可 |
| `clear_all` | int | 是 | 清空顾客浏览的全部商品功能，`1` 代表开启这个功能，`2` 代表关闭。开启后，在前台商城，商品浏览记录，将出现清空商品历史记录的按钮，点击后清空 |
| `clear_all_text` | object | 是 | 当 `clear_all` 值为 `1`，显示清空按钮，按钮的文字在这里设置，支持多语言。结构见下方「多语言文字结构」 |
| `clear_all_popup_text` | object | 是 | 点击清空按钮，出现确认框让顾客进一步确认是否清空商品浏览记录，在确认框里面显示的文字，支持多语言。结构见下方「多语言文字结构」 |
| `show_type` | int | 是 | 在哪些页面显示商品浏览记录，`1` 代表所有页面（不包含购物车，订单结账页等），`2` 代表指定页面 |
| `show_pages` | array | 否 | 当 `show_type` 值为 `2`，在这里指定具体的页面，通过 [页面类型列表](../shop-info/page_types.md) 得到可以勾选的页面类型列表 |
| `show_position` | int | 是 | 显示位置：`1` 代表左侧顶部，`2` 左侧中部，`3` 左侧底部，`4` 右侧顶部，`5` 右侧中部，`6` 右侧底部 |
| `diy_config` | object | 是 | 自定义样式，详细说明见下方「diy_config 字段说明」 |
| `name` | string | 否 | 默认语言下的文字内容 |
| `language` | object | 否 | 各语言的翻译文字，key 为语言代码（如 `cn` 简体中文），value 为对应语言的文字；没有翻译时为空对象 `{}` |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `diy_config.buttonName` | object | 否 | 商品浏览记录-按钮文字（当商品浏览记录收起的时候，显示的按钮，点击按钮后弹开显示商品历史记录），文字支持多语言，结构见上方「多语言文字结构」 |
| `diy_config.buttonBg` | string | 否 | 自定义样式 - 按钮背景颜色（该配置仅对 vue 模版生效，新架构 liquid 模版：mirox，birox 模版将走全局配置的颜色方案配置） |
| `diy_config.buttonColor` | string | 否 | 自定义样式 - 按钮文字颜色（该配置仅对 vue 模版生效，新架构 liquid 模版：mirox，birox 模版将走全局配置的颜色方案配置） |
| `diy_config.clearColor` | string | 否 | 自定义样式 - 清空全部文案颜色（该配置仅对 vue 模版生效，新架构 liquid 模版：mirox，birox 模版将走全局配置的颜色方案配置） |

### 多语言文字结构

`clear_all_text`、`clear_all_popup_text`、`diy_config.buttonName` 均为多语言文字结构：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言下的文字内容 |
| `language` | object | 各语言的翻译文字，key 为语言代码（如 `cn` 简体中文），value 为对应语言的文字；没有翻译时为空对象 `{}` |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

### diy_config 字段说明

`diy_config` 是 json 结构，进行说明：

| 字段 | 类型 | 说明 |
|------|------|------|
| `diy_config.buttonName` | object | 商品浏览记录-按钮文字（当商品浏览记录收起的时候，显示的按钮，点击按钮后弹开显示商品历史记录），文字支持多语言，结构见上方「多语言文字结构」 |
| `diy_config.buttonBg` | string | 自定义样式 - 按钮背景颜色（该配置仅对 vue 模版生效，新架构 liquid 模版：mirox，birox 模版将走全局配置的颜色方案配置） |
| `diy_config.buttonColor` | string | 自定义样式 - 按钮文字颜色（该配置仅对 vue 模版生效，新架构 liquid 模版：mirox，birox 模版将走全局配置的颜色方案配置） |
| `diy_config.clearColor` | string | 自定义样式 - 清空全部文案颜色（该配置仅对 vue 模版生效，新架构 liquid 模版：mirox，birox 模版将走全局配置的颜色方案配置） |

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
| `data` | array | 保存成功时返回空数组 `[]` |

## 注意
1. 本 API 与 [商品浏览记录-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. `show_pages` 仅在 `show_type` 值为 `2` 时生效，页面类型列表通过 [页面类型列表](../shop-info/page_types.md) 接口获取。
3. `buttonBg`、`buttonColor`、`clearColor` 为颜色值，格式为十六进制色值（如 `#202020`、`#FFFFFF`）。
4. `buttonBg`、`buttonColor`、`clearColor` 三个颜色配置仅对 vue 模版生效，新架构 liquid 模版（mirox，birox 模版）将走全局配置的颜色方案配置。
5. **必填与保存说明**：接口不校验必填字段，但缺省提交时 `status` 会被设为默认值 2（关闭）、`diy_config` 等多语言/样式字段可能被清空，请先通过 [商品浏览记录-获取配置](./get.md) 获取完整配置，修改后整体提交所有字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodviewed/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status":1,"view_type":2,"auto_play":1,"button_type":2,"image_type":1,"clear_all":1,"clear_all_text":{"name":"Clear All","language":{"cn":"清空"}},"clear_all_popup_text":{"name":"Are you sure you want to clear your browsing history?","language":{"cn":"确认清空、。？"}},"show_type":1,"show_pages":["product","collection"],"show_position":1,"diy_config":{"buttonName":{"name":"Recently Viewed","language":[]},"buttonBg":"#202020","buttonColor":"#FFFFFF","clearColor":"#202020"}}'
```

## 补充说明（实测/建议）
1. 本 API 与 [商品浏览记录-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. > `language` 无翻译时返回空数组 `[]`（实测确认），提交时可传空对象或空数组。
3. > ⚠️ 字段名为 **`language`**（不是其他模块的 `lang_params`）。
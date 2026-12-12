# 插件：商品组-详细

> 路径：`GET /api/skill/addons-prodgroup/info`
> 获取指定商品组的详细信息，包含 popup_content 完整配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 商品组 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 8,
        "shop_id": 15,
        "status": 1,
        "show_type": 2,
        "group_name": "方案名称2",
        "title": {
            "name": "商品组名称2",
            "lang_params": []
        },
        "is_need_popup": 1,
        "popup_link_text": {
            "name": "锚文本",
            "lang_params": []
        },
        "popup_content": {
            "open_type": 2,
            "link_open_type": 2,
            "image": "/common/15/image/2024/09/19/3eabf9231febcabe54f9a76eabf0d805.jpg",
            "content": {
                "name": "123321",
                "lang_params": []
            },
            "popup_link": {
                "url_type": 3,
                "url_value": "/products/2026-new-style-halloween-cosplay-justice-league-wonder-woman-style-polyester-dress-costume-greek-goddess-role-play-outfit-me3rdbr0",
                "object_id": 7143,
                "object_title": "2026 New Style Halloween Cosplay Justice League Wonder Woman Style Polyester Dress Costume-Greek Goddess Role Play Outfit"
            },
            "button_1": {
                "name": "111",
                "lang_params": []
            },
            "button_1_link": {
                "url_type": 1,
                "url_value": "/",
                "object_id": "",
                "object_title": ""
            },
            "button_2": {
                "name": "22",
                "lang_params": []
            },
            "button_2_link": {
                "url_type": 5,
                "url_value": "/blog/why-classic-rose-gold-engagement-rings-are-a-timeless-choice",
                "object_id": 548,
                "object_title": "Why Classic Rose Gold Engagement Rings Are a Timeless Choice"
            }
        },
        "created_at": "2024-09-20 16:41:16",
        "updated_at": "2026-07-30 11:28:24"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 商品组 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态。`1` 开启，`2` 关闭 |
| `data.show_type` | int | 展示方式。`1` 文字，`2` 使用商品主图 |
| `data.group_name` | String | 组名称，主要用于后台查看 |
| `data.title` | Object | 标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译 |
| `data.is_need_popup` | int | 商品组说明信息开关。`1` 开启，`2` 关闭 |
| `data.popup_link_text` | Object | 商品组说明信息-锚文本，支持多语言格式。当 `is_need_popup=1` 时有效 |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 更新时间 |
| `data.popup_content` | Object | 商品组说明信息-详细内容。当 `is_need_popup=1` 时有效 |
| `data.popup_content.open_type` | int | 详细内容展示方式。`1` 弹窗展示，`2` 跳转链接（浏览器新 tab 打开） |
| `data.popup_content.link_open_type` | int | 链接打开类型。当 `open_type=2` 时有效。`1` 当前页面打开，`2` 浏览器新 tab 打开 |
| `data.popup_content.image` | String | 展示图片路径。当 `open_type=1` 时有效。图片上传使用 [图片-上传图片](../base-images/upload.md) |
| `data.popup_content.content` | Object | 文字内容，支持多语言格式。当 `open_type=1` 时有效 |
| `data.popup_content.popup_link` | Object | 跳转链接。当 `open_type=2` 时有效。值为链接选择器对象，详见表后说明 |
| `data.popup_content.button_1` | Object | 按钮1的文字，支持多语言格式。当 `open_type=1` 时有效 |
| `data.popup_content.button_1_link` | Object | 按钮1对应的链接，值为链接选择器对象。当 `open_type=1` 时有效 |
| `data.popup_content.button_2` | Object | 按钮2的文字，支持多语言格式。当 `open_type=1` 时有效 |
| `data.popup_content.button_2_link` | Object | 按钮2对应的链接，值为链接选择器对象。当 `open_type=1` 时有效 |
| `url_type` | int | 链接类型 code，详见下表 |
| `url_value` | String | 链接值 |
| `object_id` | int | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | String | 对应实体的标题 |

## 附加表格（枚举/配置）

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义 URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页 | `/collections` | 专辑列表入口 |

### 链接选择器字段说明

`popup_link`、`button_1_link`、`button_2_link` 均为链接选择器对象，包含以下字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| `url_type` | int | 链接类型 code，详见下表 |
| `url_value` | String | 链接值 |
| `object_id` | int | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | String | 对应实体的标题 |

### url_type 类型枚举

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义 URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页 | `/collections` | 专辑列表入口 |

> **url 拼接规则**：
> - 固定链接（code 1、7、9、10、11、12）：`url_value` 为固定路径
> - 动态链接（code 2、3、4、5、6）：将 `{handle}` 替换为所选实体的 handle
> - code 8（自定义 URL）：手动填写任意完整 URL

## 注意
1. `popup_content` 仅在 `is_need_popup=1` 时有效，否则前台不展示商品组说明信息。
2. `open_type=1`（弹窗展示）时，`image`、`content`、`button_1`/`button_2` 相关字段有效。
3. `open_type=2`（跳转链接）时，`link_open_type` 和 `popup_link` 字段有效。
4. 链接选择器的完整类型列表可通过 [菜单-Url选择器](../menu/url-select.md) 获取。
5. 图片路径为相对路径，完整 URL = `base_image_url` + 相对路径（如果路径以 `http` 开头则为完整 URL，无需拼接）。`base_image_url` 通过 [获取店铺基本信息](../shop-info/init.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodgroup/info?id=8' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

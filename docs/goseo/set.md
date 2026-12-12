# Google Seo结构化数据-保存

> 路径：`POST /api/skill/addons-goseo/set`
> 保存/更新 Google SEO 结构化数据配置，用于控制网站在 Google 搜索结果中的呈现方式。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `logo_status` | int | 是 | Logo 徽标：`1` 开启，`2` 关闭。开启后 Google 搜索会在结果和知识面板中展示网站 Logo |
| `sitelinks_search_box` | int | 是 | 网站链接搜索框：`1` 开启，`2` 关闭。开启后在搜索结果中展示网站内搜索框 |
| `product_review` | int | 是 | 商品信息：`1` 开启，`2` 关闭。开启后在 Google 搜索结果中展示商品信息及评论评星 |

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
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. 三个字段均为必填，不可为空
2. Google 结构化数据生效有延迟，开启后需等待 Google 重新抓取页面
3. Logo 徽标功能需要站点已设置 Logo 图片才能正常展示

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-goseo/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"logo_status":1,"sitelinks_search_box":1,"product_review":1}'
```

## 补充说明（实测/建议）
1. > 按字段更新：未提交的字段保持原值（实测确认不会清空）；仍建议把 3 个字段一起完整提交。
2. set 按字段更新：未提交的字段保持原值（实测确认）；仍建议完整提交三字段
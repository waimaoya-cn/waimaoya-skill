# B2B询价表-保存配置

> 路径：`POST /api/skill/addons-b2binquiresheet/set`
> 保存/更新 B2B 询价表插件的配置。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开关：`1` 开启，`2` 关闭 |
| `show_in_collection` | int | 是 | 商品专辑页展示：`1` 开启（显示侧栏询盘单列表），`2` 关闭 |
| `show_in_product` | int | 是 | 商品详情页展示：`1` 开启（显示侧栏询盘单列表），`2` 关闭 |
| `position` | int | 是 | 显示位置：`1` 左上，`2` 左，`3` 左下，`4` 右上，`5` 右，`6` 右下 |
| `form_show_type` | int | 是 | 询盘模式：`1` 弹窗（当前页显示），`2` 跳转（独立页面） |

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

1. 所有字段均为必填，请提交完整配置；缺省未提交的字段会以默认值保存（`status`、`show_in_collection`、`show_in_product`、`position` 缺省为 `2`，`form_show_type` 缺省为 `1`），可能导致插件被意外关闭
2. `show_in_collection` 和 `show_in_product` 分别控制专辑页和详情页的侧栏询盘单展示
3. `form_show_type = 1`（弹窗）时，询盘表单以弹窗形式展示；`form_show_type = 2`（跳转）时，跳转到独立页面
4. 本插件仅适用于 B2B 店铺（B2C 店铺不支持）；需在店铺开通该插件（addons）后方可调用，否则接口返回 addons not permit 错误。
5. 保存前建议先调用 [B2B询价表-获取配置](./config-get.md) 获取当前配置，在此基础上修改后整体提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2binquiresheet/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status":1,"position":4,"show_in_collection":1,"show_in_product":1,"form_show_type":1}'
```

# 商品列表描述-保存配置

> 路径：`POST /api/skill/addons-prodlistattr/set`
> 保存商品列表描述插件的配置信息（开启状态、显示位置）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件「商品列表描述」开启状态，1开启，2关闭 |
| `position` | int | 否 | 显示位置，仅在 vue 模版中使用；新架构模版（mirox、birox）有着更强的子卡片配置，因此不使用该配置。位置的可选值可通过 [商品列表描述-位置列表](./positions.md) 接口获取 |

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
2. `position` 为显示位置，仅在 vue 模版中使用；新架构模版（mirox、birox）有着更强的子卡片配置，因此不使用该配置。
3. 保存配置后，商家端还需要进入商品编辑页面，为具体商品添加列表属性内容，保存后前台商品详情页才会展示。
4. 本接口为**全量更新**：建议先通过 [商品列表描述-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodlistattr/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "position": 3
}'
```

## 补充说明（实测/建议）
1. 本接口为**全量更新**：建议先通过 [商品列表描述-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
2. > ⚠️ 列表属性内容在**商品编辑页**为具体商品添加（非本插件 API），保存后前台详情页展示。
3. > set **按字段更新**：未提交字段保持原值（实测确认，官方文档标"全量更新"但实测为按字段）；仍建议先 [获取配置](./get.md) 再修改提交。
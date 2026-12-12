# 尺码表-保存配置

> 路径：`POST /api/skill/addons-sizechart/set`
> 保存「尺码表」插件的配置信息。尺码表，并不仅仅是服装尺码长度，还包含重量，体积等单位。前台商城，商品详情页，可看到尺码表，点击尺码表按钮后，即可在弹窗，看到尺码表的详细信息，您可以点击 CM、IN 进行长度单位的换算。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 尺码表插件开启状态，`1` 开启，`2` 关闭 |
| `position` | int | 是 | 展示方式，`1` 规格款式上方，`2` 规格款式下方 |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 保存成功时返回空数组 `[]` |

## 注意
1. 本 API 与 [尺码表-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. `position`（展示方式）这个配置项，只对 vue 模版有效，对新架构模版 mirox、birox 是无效的。新架构模版是可以通过装修卡片：产品信息，该卡片的子卡片：附加按钮，通过拖动这个子卡片的位置来实现位置的改变，这个方式更灵活。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-sizechart/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "position": 1
}'
```

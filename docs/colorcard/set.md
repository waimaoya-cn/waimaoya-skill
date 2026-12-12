# 商品属性色卡-保存配置

> 路径：`POST /api/skill/addons-colorcard/set`
> 保存商品属性色卡插件的配置信息（插件开关状态、色卡尺寸）

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开启状态：`1` 开启，`2` 关闭 |
| `show_type` | int | 是 | 色卡尺寸：`1` 小，`2` 中，`3` 大 |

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
1. **推荐流程**：先通过 [商品属性色卡-获取配置](./get.md) 获取当前配置，在原有基础上修改，再调用本接口保存。
2. `status=1` 开启后，前台商城商品详情页的 `color` 规格属性才会以色卡形式展示。
3. `status`、`show_type` 均为必填：`status` 仅支持 1（开启）或 2（关闭），`show_type` 仅支持 1（小）/2（中）/3（大）。缺失的字段不会被保存（配置保持原值），请一次性提交完整配置。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-colorcard/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status":1,"show_type":2}'
```

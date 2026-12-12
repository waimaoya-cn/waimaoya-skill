# 商品移入换图-保存配置

> 路径：`POST /api/skill/addons-prodtwoimage/set`
> 保存/更新商品移入换图功能的开关状态。开启后商品列表页鼠标移入时显示第二张图片。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 功能开关：`1` 开启，`2` 关闭 |

> **注意**：`status` 未提交时会被设为默认值 2（关闭），请完整提交。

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
1. `status` 未提交时会被设为默认值 2（关闭），请完整提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodtwoimage/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status":1}'
```

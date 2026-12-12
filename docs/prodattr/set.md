# 商品附加属性-保存配置

> 路径：`POST /api/skill/addons-prodattr/set`
> 保存商品附加属性插件的配置信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开启状态。`1` 开启，`2` 关闭 |
| `show_type` | int | 是 | 显示位置。`1` 商品描述内容顶部，`2` 商品描述右侧的 tab 中显示 |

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
| `data` | array | 空数组 |

## 注意
1. 本 API 与 [商品附加属性-获取配置](./get.md) 配对使用：先获取配置，修改后调用本 API 保存。
2. **按字段保存说明**：`status` 未提交时会被设为默认值 2（关闭），`show_type` 未提交时保持原值。建议完整提交 `status` 和 `show_type` 两个字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodattr/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"status": 1, "show_type": 2}'
```

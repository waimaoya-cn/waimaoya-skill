# 装修市场-更新到模版

> 路径：`POST /api/skill/theme-liquid/use-market-theme-diy`
> 将装修市场的某个预设样式方案应用到指定的店铺模板，页面布局、组件配置等直接生效。使用前需先通过 [装修市场-列表](./market-list.md) 选择样式并获取 `identity`。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 店铺模板 ID。从 [店铺模版-列表](./shop-list.md) 获取 |
| `theme_identity` | string | 是 | 系统模板标识。从 [店铺模版-列表](./shop-list.md) 获取 |
| `sample_data_identity` | string | 是 | 预设样式的 `identity`。从 [装修市场-列表](./market-list.md) 返回值 `sample_data` 中的 `identity` 获取 |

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

> **注意**：只有新架构模板（Liquid 模板）才支持此功能。

1. `sample_data_identity` 从 [装修市场-列表](./market-list.md) 获取
2. `theme_id` 从 [店铺模版-列表](./shop-list.md) 获取
3. `theme_identity` 从 [店铺模版-列表](./shop-list.md) 获取
4. 应用后样式直接生效到店铺模板，无需额外发布步骤
5. 此操作会覆盖店铺模板当前的页面布局和组件配置

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme-liquid/use-market-theme-diy' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":832,"theme_identity":"new_default_theme","sample_data_identity":"baby"}'
```

## 补充说明（实测/建议）
1. > ⚠️ 此操作会**覆盖**店铺模版当前的页面布局和组件配置。只有新架构模版（Liquid 模版）支持。
2. ⚠️ 此操作会覆盖店铺模版的当前页面布局和组件配置。
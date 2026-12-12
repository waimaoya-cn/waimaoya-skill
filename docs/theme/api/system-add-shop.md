# 系统模版 — 添加到店铺

`POST /api/skill/theme/shop-add-theme`

将系统模版添加到当前店铺，生成独立的店铺模版实例。同一系统模版可多次添加。

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `theme_identity` | string | 是 | 系统模版的 identity，从 [系统模版-列表](./system-list.md) 获取 |

## 请求示例

```bash
'{"theme_identity":"new_default_theme"}' | node scripts/proxy/api-call.js POST /api/skill/theme/shop-add-theme
```

## 响应

### 成功 (code=200)

```json
{ "code": 200, "data": [], "message": "success" }
```

## 注意事项

1. 同一个系统模版可多次添加，每次生成独立的店铺模版实例
2. 添加后在 [店铺模版-列表](./shop-list.md) 中查看
3. 完整链路：系统模版列表 → 本接口 → 店铺模版列表

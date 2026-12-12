# 专辑商品动态排序-保存配置

> 路径：`POST /api/skill/addons-collsort/set`
> 保存专辑商品动态排序插件的配置信息（开启/关闭插件）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开关状态：1开启，2关闭 |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `status` 必填，仅支持 1（开启）或 2（关闭）。
2. 插件开启后（`status=1`），前台商品专辑页面可通过 URL 参数 `showspu=aaaa,bbbb,cccc` 进行商品动态排序（spu 值为 aaaa 的商品显示在第 1 位，bbbb 在第 2 位，以此类推）。
3. 顾客访问带 `showspu` 参数的 URL 后，该值会存储到浏览器 localStorage，后续通过菜单链接重新进入专辑页面（URL 不带参数）时，系统会从 localStorage 查找值并生效。
4. `showspu` 为固定参数 key，必须使用该 key 才有效。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-collsort/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1
}'
```

## 补充说明（实测/建议）
1. **⚠️ API 不校验 status 取值范围（实测）**：传 `3` 等非法值会被原样保存且返回 200，可能破坏前台排序功能；只应传 1/2。
2. 空提交（`{}`）返回 200 但**不改动配置**（实测），请始终显式传 status。
# 博客文章 — 显示配置

`POST /api/skill/blog-article/get` → `POST /api/skill/blog-article/set`

管理前台商城博客部分的显示配置（是否显示作者、是否显示日期）。

## 获取配置

无参数。

### 响应示例

```json
{
    "code": 200,
    "data": {
        "show_author": 1,
        "show_date": 1
    },
    "message": "success"
}
```

### 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `show_author` | int | `1` 显示作者 / `2` 隐藏作者 |
| `show_date` | int | `1` 显示日期 / `2` 隐藏日期 |

## 保存配置

### 参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `show_author` | int | ✅ | `1` 显示作者 / `2` 隐藏作者 |
| `show_date` | int | ✅ | `1` 显示日期 / `2` 隐藏日期 |

### 响应示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 用法

```bash
# 获取
node scripts/proxy/api-call.js POST /api/skill/blog-article/get

# 保存
'{"show_author":1,"show_date":1}' | node scripts/proxy/api-call.js POST /api/skill/blog-article/set
```

> 该配置影响前台商城所有博客文章的展示效果。

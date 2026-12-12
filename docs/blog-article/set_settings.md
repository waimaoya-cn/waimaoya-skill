# 博客文章-保存配置

> 路径：`POST /api/skill/blog-article/set`
> 设置博客文章的前台显示配置：前台商城博客部分是否显示文章作者、是否显示文章日期。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `show_author` | int | 是 | 前台商城博客部分是否显示作者。`1` 显示作者，`2` 隐藏作者 |
| `show_date` | int | 是 | 前台商城博客部分是否显示日期。`1` 显示日期，`2` 隐藏日期 |

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-article/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "show_author": 1,
    "show_date": 1
}'
```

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
| `data` | Array | 返回数据（成功时为空数组） |

## 注意

1. `show_author` 和 `show_date` 均为必填
2. 该配置影响前台商城所有博客文章的展示效果
3. 与 [博客文章-获取配置](./get_settings.md) 配套使用，先使用get获取配置，修改配置后，使用set 保存配置

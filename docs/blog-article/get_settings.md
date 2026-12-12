# 博客文章-获取配置

> 路径：`POST /api/skill/blog-article/get`
> 获取博客文章的前台显示配置：前台商城博客部分是否显示文章作者、是否显示文章日期。

## 请求参数

无需传递请求参数。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-article/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

## 返回示例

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

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.show_author` | int | 前台商城博客部分是否显示作者。`1` 显示作者，`2` 隐藏作者 |
| `data.show_date` | int | 前台商城博客部分是否显示日期。`1` 显示日期，`2` 隐藏日期 |

## 注意

1. 无需传递任何请求参数
2. 该配置影响前台商城所有博客文章的展示效果

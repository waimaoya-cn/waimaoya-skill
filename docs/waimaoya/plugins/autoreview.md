# 评论自动生成（autoreview）

> 分类：plugin ｜ 关键词：评论自动生成、评论模板、配置方案、Task列表、Task信息

> 店铺类型：B2C ｜ 类型：AI-人工智能 ｜ addons_type=1

## 功能简介

评论自动生成

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/autoreview/theme-list` | 评论模板 |
| `/addons/autoreview/theme-info` | 配置方案 |
| `/addons/autoreview/task-list` | Task列表 |
| `/addons/autoreview/task-info` | Task信息 |

## 操作步骤

### 说明

> 通过chatgpt，进行评论的自动生成

### 创建评论模板

首先，您需要创建一个正确的评论生成模板

1.创建评论模板，使用已有的评论模板

2.点击使用后，将会自动填写如下的内容：

```
我买了一个{product_title}，他是{website_url}生产的，{website_url}是专门的{product_title}，我对该产品很满意，请帮我从售后服务写{review_count}个用英语并使用不同的视角产品评价，每个评价字数在{review_string_count}，然后随机起的名字，并以json的格式输出，每个必须放在一个列表里，随机生成英文名称和email地址，不要带有其他内容，json格式参考如下: {json_format}
```

需要注意的是带有`{}`是变量，解释如下：
- {product_title}：商品的标题
- {website_url}：网站首页url
- {review_count}：生成评论的个数，可以使用3-5
- {review_string_count}：评论内容的字数，注意是单词个数，不是字符个数，默认使用200之内即可
- {json_format}：生成评论的json格式，这个是必须包含的，必须在结尾处写上`json格式参考如下`,即使您用英语写这个评论模板，也是需要写上这个，否则返回的格式将无法写入数据库。

填写完成后，保存

### 创建生成评论task

填写表单信息

保存，生成task即可，等待一段时间计划任务的执行。

即可查看生成的商品评论


## 常见问题

- 注意的是带有`{}`是变量，解释如下：
- 注意是单词个数，不是字符个数，默认使用200之内即可

# 商品列表描述-位置列表

> 路径：`GET /api/skill/addons-prodlistattr/positions`
> 获取商品列表描述插件支持的位置列表，供保存配置时选择位置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "text": "位置一",
      "code": 1
    },
    {
      "text": "位置二",
      "code": 2
    },
    {
      "text": "位置三",
      "code": 3
    },
    {
      "text": "位置四",
      "code": 4
    },
    {
      "text": "位置五",
      "code": 5
    }
  ],
  "message": "success"
}
```

## 返回字段
data 为数组，每个元素代表一个可选的显示位置：

| 字段 | 类型 | 说明 |
|------|------|------|
| `text` | string | 位置名称（位置一 ~ 位置五） |
| `code` | int | 位置代码（1 ~ 5），保存配置时 position 使用该值 |

## 注意
1. 该接口用于 [商品列表描述-保存配置](./set.md)，获取显示位置的下拉列表数据。
2. 保存配置时，`position` 传递的是返回结果中的 `code` 字段值。
3. 显示位置仅在 vue 模版中使用；新架构模版（mirox、birox）有着更强的子卡片配置，因此不使用该配置。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodlistattr/positions' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

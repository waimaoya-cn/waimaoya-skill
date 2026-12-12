# 装修市场-列表

> 路径：`GET /api/skill/theme-liquid/get-market-list`
> 获取指定系统主题下的 Liquid 模板市场预设样式列表。每个样式代表一套完整的页面布局方案，导入后可直接生效到店铺模板。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_identity` | string | 是 | 系统模板标识。从 [店铺模版-列表](./shop-list.md)  获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "sample_data": [
            {
                "identity": "main",
                "name": {
                    "text": "主站 / 主模板",
                    "lang_params": {
                        "en": "Main",
                        "tw": ""
                    }
                },
                "image": "main.webp",
                "demo": ""
            },
            {
                "identity": "jewelry",
                "name": {
                    "text": "珠宝首饰",
                    "lang_params": {
                        "en": "Jewelry",
                        "tw": ""
                    }
                },
                "image": "jewelry.webp",
                "demo": ""
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 模板市场数据 |
| `sample_data` | array | 预设样式列表 |
| `identity` | string | 样式唯一标识。用于 [装修市场-更新到模版](./market-add-theme.md) 的 `sample_identity` 参数，调用后样式直接生效到店铺模板 |
| `name` | object | 样式名称，多语言对象 `{text, lang_params}` |
| `image` | string | 样式预览图文件名。完整 URL = `public_url` + `/system/theme/{theme_identity}/` + `image`，其中 `public_url` 从 [得到网站基础URL](../../shop-info/site_base_url.md) 获取 |
| `demo` | string | 演示链接，目前为空 |
| `text` | string | 默认语言样式名称 |
| `lang_params` | object | 各语言的翻译，key 为语言代码（如 `en`、`tw`），value 为对应翻译文本 |

## 注意

> **注意**：只有新架构模板（Liquid 模板）才支持装修市场功能。

1. `theme_identity` 从 [店铺模版-列表](./shop-list.md) 获取
2. 不同系统模板支持的预设样式列表不同
3. `identity` 字段用于 [装修市场-更新到模版](./market-add-theme.md)，调用后样式直接生效到店铺模板

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/theme-liquid/get-market-list?theme_identity=new_default_theme' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 只有新架构模版（Liquid 模版）才支持装修市场功能。
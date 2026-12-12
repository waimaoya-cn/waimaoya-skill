# 网站安全-获取配置

> 路径：`GET /api/skill/addons-securepay/site-secure-get`
> 获取网站安全**全局设置**（安全标题、图标、主题色）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "title": {
      "name": "TRUSTED STORE",
      "lang_params": {
        "fi": "LUOTTETTU VALVONTA",
        "ja": "信頼できる店",
        "lo": "ມອບ ຫມາຍ ເຖິງ",
        "cn": "受信任的存储",
        "id": "Toko terpercaya",
        "sv": "TILLVERKNING AV FÖRVALTNING",
        "pl": "ZAUFANY SKLEP",
        "en": "TRUSTED STORE"
      }
    },
    "icon": "8",
    "color": "#0CE88C"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 全局设置信息 |
| `data.title` | object | 安全标题，支持多语言 |
| `data.icon` | string | 安全图标，应用于网络安全（增强）的图标显示，值为 1、2、3、4、5、6、7、8 数字编号，代表不同的图标 |
| `data.color` | string | 风格颜色，应用于网络安全（增强）的主题色（如 #0CE88C） |
| `message` | string | 提示信息 |

### 多语言字段结构（title）

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（fi/ja/lo/cn/id/sv/pl/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 注意

1. 本接口为**全局设置**；弹窗配置见 [网站安全-弹窗-获取配置](./site-secure-popup-get.md)，各页面配置见 [网站安全-列表](./site-secure-list.md)。
2. 保存配置使用 [网站安全-保存配置](./site-secure-set.md) 接口（post 参数都是必填）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/site-secure-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

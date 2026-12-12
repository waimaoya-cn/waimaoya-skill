# 网站安全-保存配置

> 路径：`POST /api/skill/addons-securepay/site-secure-set`
> 保存网站安全**全局设置**（安全标题、图标、主题色）。post 参数都是必填。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | object | 是 | 安全标题，支持多语言 |
| `icon` | string | 是 | 安全图标，应用于网络安全（增强）的图标显示，值为 1、2、3、4、5、6、7、8 数字编号，代表不同的图标 |
| `color` | string | 是 | 风格颜色，应用于网络安全（增强）的主题色（如 #0CE88C） |

### title 多语言字段结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（fi/ja/lo/cn/id/sv/pl/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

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
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：post 参数都是必填，建议先调用 [网站安全-获取配置](./site-secure-get.md) 获取当前配置，修改后再提交。
2. `icon` 的值为 1~8 数字编号，代表不同的安全图标。
3. 弹窗配置使用 [网站安全-弹窗-保存配置](./site-secure-popup-set.md) 接口；各页面配置使用 [网站安全-保存](./site-secure-save.md) 接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-securepay/site-secure-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
}'
```

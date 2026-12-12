# 菜单-Url选择器

> 路径：`GET /api/skill/menu/get-item-types`
> 此接口用于获取菜单子项可选的链接类型列表。创建/编辑菜单子项时，用于下拉选择链接类型。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_identity` | string | 否 | 当前模版的唯一标识 key。可通过 [获取店铺基本信息](../shop-info/init.md) 获取。不传时按默认模版返回链接类型，建议传入以确保与实际模版匹配 |

## 返回示例

```json
{
    "code": 200,
    "data": [
        { "text": "首页", "url": "/", "code": 1 },
        { "text": "商品专辑页", "url": "/collections/", "code": 2 },
        { "text": "专辑列表页（指定专辑）", "url": "/collections", "code": 12 },
        { "text": "商品详情页", "url": "/products/", "code": 3 },
        { "text": "商品评论页", "url": "/review/all", "code": 11 },
        { "text": "博客专辑页", "url": "/blogs/", "code": 4 },
        { "text": "博客文章页", "url": "/blog/", "code": 5 },
        { "text": "自定义页面", "url": "/pages/", "code": 6 },
        { "text": "查询订单", "url": "/account/order-query", "code": 7 },
        { "text": "Contacts", "url": "/contacts", "code": 9 },
        { "text": "自定义URL", "code": 8, "url": "" }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array[object] | 链接类型列表 |

### data 子项字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 类型值，即菜单子项的 `url_type` |
| `text` | string | 类型显示名称 |
| `url` | string | 类型对应的 URL 前缀或完整 URL |

## url_type 类型枚举

| code | text | url | 说明 |
|------|------|-----|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页（指定专辑） | `/collections` | 专辑列表入口 |

> **注意**：上表为系统支持的完整类型列表。实际接口返回的类型会根据店铺已安装的插件及相关设置进行过滤，不同店铺返回的类型数量可能不同。例如：`code 10`（商品专辑页-所有商品）依赖商品专辑插件且开启对应设置，`code 11`（商品评论页）依赖商品评论插件，未开启时接口不会返回对应类型。

## url 中的动态变量（{handle}）如何获取

接口返回的 url 格式中，有的 url 存在**动态变量**，譬如：`/collections/{handle}`，这里的 `{handle}` 是商品专辑的 handle。要生成完整的链接，需要先通过相应的 api 获取实体的 handle、title 等信息。

**只有 url 格式还不够**：上面的 url 格式只是模板，要拿到具体的 url 值，还需要调用对应的 api 获取数据。譬如：商品，给定了商品 id，如果需要获取 `{handle}`，则需要通过商品详细 api，得到商品的 handle、title 等信息。

下面几种选择器的 url 存在动态数据：

- 商品专辑页（code `2`）
- 商品详情页（code `3`）
- 博客文章页（code `5`）
- 博客专辑页（code `4`）
- 自定义页面（code `6`）

每种类型对应的 API 如下（列表 api 用于选择实体，详情 api 用于获取 handle、title 等信息）：

| 类型 | 列表 API | 详情 API |
|------|----------|----------|
| 商品 | [商品-列表](../products/api/product-list.md) | [商品-详情](../products/api/product-info.md) |
| 商品专辑 | [商品专辑-列表](../collections/list.md) | [商品专辑-详情](../collections/info.md) |
| 博客文章 | [博客文章-列表](../blog-article/list.md) | [博客文章-详情](../blog-article/info.md) |
| 博客专辑 | [博客专辑-列表](../blog-collection/list.md) | [博客专辑-详情](../blog-collection/info.md) |
| 自定义页面 | [自定义页面-列表](../page/api/page-list.md) | [自定义页面-详情](../page/api/page-info.md) |

## url 对象生成格式

对于使用选择器的数据，需要生成一定格式的 url 对象，包含 `url_type`、`url_value`、`object_id`、`object_title` 等字段：

### 1. 首页

- `url_type`：类型
- `url_value`：首页的 url path

```json
{ "url_type": 1, "url_value": "/", "object_id": "", "object_title": "" }
```

### 2. 商品专辑

- `url_type`：类型
- `url_value`：商品专辑的 url path
- `object_id`：商品专辑 id
- `object_title`：商品专辑标题

```json
{ "url_type": 2, "url_value": "/collections/electric-nail-clippers", "object_id": 401, "object_title": "Electric Nail Clippers" }
```

### 3. 商品

- `url_type`：类型
- `url_value`：商品的 url path
- `object_id`：商品 id
- `object_title`：商品标题

```json
{ "url_type": 3, "url_value": "/products/led-fiber-optic-baseball", "object_id": 7130, "object_title": "LED Fiber Optic Baseball" }
```

### 4. 博客专辑

- `url_type`：类型
- `url_value`：博客专辑的 url path
- `object_id`：博客专辑 id
- `object_title`：博客专辑标题

```json
{ "url_type": 4, "url_value": "/blogs/fashion-news", "object_id": 66, "object_title": "Fashion News" }
```

### 5. 博客文章

- `url_type`：类型
- `url_value`：博客文章的 url path
- `object_id`：博客文章 id
- `object_title`：博客文章标题

```json
{ "url_type": 5, "url_value": "/blog/top-10-dresses-2026", "object_id": 88, "object_title": "Top 10 Dresses 2026" }
```

### 6. 自定义页面

- `url_type`：类型
- `url_value`：自定义页面的 url path
- `object_id`：自定义页面 id
- `object_title`：自定义页面标题

```json
{ "url_type": 6, "url_value": "/pages/about-us", "object_id": 23, "object_title": "About Us" }
```

## 注意
1. `theme_identity` 为当前模版标识，不同模版可能支持不同的链接类型
2. `code` 对应菜单子项的 `url_type` 字段
3. 类型 `1`、`7`、`9`、`10`、`11`、`12` 为固定链接，选择后无需指定具体对象
4. 类型 `2`、`3`、`4`、`5`、`6` 为指定实体链接，选择后需通过其他 API 获取可选实体列表
5. 类型 `8` 为自定义 URL，`url` 需用户手动输入
6. 对于带动态变量的 url（商品专辑页、商品详情页、博客文章页、博客专辑页、自定义页面），需要通过对应的列表/详情 API 获取实体的 handle 等信息，再生成完整的 url 对象，详见上方「url 中的动态变量（{handle}）如何获取」与「url 对象生成格式」章节。
7. 接口返回的链接类型受店铺插件与相关设置影响（详见上方说明），实际可用类型以接口返回为准

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/menu/get-item-types?theme_identity=new_default_theme' \
--header 'skill-access-token: {your-skill-access-token}'
```

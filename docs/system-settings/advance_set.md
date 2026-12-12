# 系统-高级设置-保存

> 路径：`POST /api/skill/system-setting/advance-set`
> 此接口用于保存系统高级设置

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_search_type` | int | 是 | 商品搜索模式。`1` = Mysql 模糊搜索（Mysql 的 %like% 模糊匹配，没有语意分析，只是单纯的字符串匹配，搜索的范围为商品的标题），`2` = Mysql 全文搜索（默认搜索方式，利用数据库的全文搜索，速度较快，会进行语意分析，搜索的范围为商品的标题和描述） |
| `product_search_like_type` | int | 是 | 商品搜索匹配。`1` = 全部匹配，`2` = 包含匹配 |
| `download_file_type` | int | 是 | 文件下载类型。`1` = 直接下载，`2` = 通过 email 附件发送文件 |
| `referrerpolicy` | int | 是 | 盗链设置。图片盗链指的是独立站使用第三方的图片（譬如：1688 的图片 URL），1688 的图片加入了防盗链机制进而导致无法访问图片，开启该选项可以绕过 1688 的防盗链。如果使用的都是本地图片，则关闭即可。`1` = 开启，`2` = 关闭 |
| `liquid_debug` | int | 是 | Liquid 模版开发模式。仅针对 Liquid 模版，线上运行请关闭该配置项，否则将耗费系统性能。只有进行模版二次开发的时候才会开启，开启后使用 Chrome 浏览器访问前台商城，F12 打开开发者窗口，console 部分可以看到系统变量的值，具体使用请参看开发文档，线上运营后一定要记得关闭。`1` = 开启，`2` = 关闭 |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. 所有字段均为必填
2. `liquid_debug` 开启后线上运行会耗费系统性能，仅在二次开发时使用，线上运营务必关闭
3. `referrerpolicy` 用于绕过第三方图片（如 1688）的防盗链，本地图片无需开启
4. 调用本api，需要先调用：[系统-高级设置-获取](./advance_get.md) ，获取值后，再修改值，然后再保存
5. 注意：api配置保存是全量保存，即时您只配置修改一个选项，也要进行全量保存，因此，先通过`获取api`得到数据，然后进行更改数据，然后进行保存

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-setting/advance-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "product_search_type": 1,
    "product_search_like_type": 2,
    "download_file_type": 1,
    "referrerpolicy": 1,
    "liquid_debug": 1
}'
```

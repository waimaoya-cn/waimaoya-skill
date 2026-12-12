# 微信h5登录与分享-获取配置

> 路径：`GET /api/skill/addons-wechat/get`
> 获取微信 H5 登录与分享插件的配置信息（微信公众号 AppId/AppSecret、登录/分享开关、各页面分享内容）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "app_id": "wxb508f3849c440445",
    "app_secret": "b4375e10ff************5700697a4f",
    "is_h5_login": 1,
    "is_h5_share": 1,
    "home_title": {
      "en": "home title",
      "text": "首页分享标题",
      "language_name": {
        "fr": "Page d'accueil Partager le titer",
        "ko": "홈 공유 제목",
        "ja": "トップページ共有タイトル",
        "de": "Homepage Titel teilen",
        "tw": "首頁分享標題",
        "it": "Titolo della condivisione della casa",
        "lo": "ເກີດຂໍ້ຜິດພາດພາດ",
        "th": "หน้าแรกแบ่งปันชื่อ",
        "cn": "首页分享标题",
        "en": "Home Share Title"
      }
    },
    "home_desc": {
      "en": "home desc",
      "text": "首页分享描述",
      "language_name": {
        "fr": "Page d'accueil Partager la description",
        "ko": "홈 페이지 공유 설명",
        "ja": "トップページの共有説明",
        "de": "Home Share Beschreibung",
        "tw": "首頁分享描述",
        "it": "Descrizione della condivisione della home page",
        "lo": "ຕອບຄົວ ຫນ້າ ຫນ້າ",
        "th": "หน้าแรกแบ่งปันคำอธิบาย",
        "cn": "首页分享描述",
        "en": "Home page share description"
      }
    },
    "home_image": "/product/15/image/2023/08/16/0d23003faaabfa5853dce74ce4ca47be.webp",
    "coll_desc": {
      "en": "coll desc",
      "text": "专辑分享描述",
      "language_name": {
        "fr": "Description du partage d'album",
        "ko": "앨범 공유 설명",
        "ja": "アルバムシェアの説明",
        "de": "Album teilen Beschreibung",
        "tw": "專輯分享描述",
        "it": "Descrizione della condivisione dell'album",
        "lo": "ໂປຣເເກຣມແກ້ໄຂ",
        "th": "คำอธิบายการแชร์อัลบั้ม",
        "cn": "专辑分享描述",
        "en": "Album Sharing Description"
      }
    },
    "coll_image": "/product/15/image/2023/08/16/f8d86e212801126436c87cfee12f6e69.webp",
    "page_image": "/product/15/image/2023/08/16/8ec59f30137056e43bf2b03191764b22.webp",
    "blog_image": "/product/15/image/2023/08/16/b9d671e4242f7d56a29000249673060e.webp"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.app_id` | string | 微信 App ID |
| `data.app_secret` | string | 微信 App Secret（脱敏显示） |
| `data.is_h5_login` | int | H5 微信登录：1开启，2关闭 |
| `data.is_h5_share` | int | H5 微信分享：1开启，2关闭 |
| `data.home_title` | object | 分享首页-标题，支持多语言 |
| `data.home_desc` | object | 分享首页-描述，支持多语言 |
| `data.home_image` | string | 分享首页-图片 |
| `data.coll_desc` | object | 分享专辑页-描述，支持多语言 |
| `data.coll_image` | string | 分享专辑页-图片 |
| `data.page_image` | string | 分享自定义页-图片 |
| `data.blog_image` | string | 分享博客文章页-图片 |
| `message` | string | 提示信息 |

### 多语言字段结构

`home_title`、`home_desc`、`coll_desc` 均为多语言字段，结构如下：

| 字段 | 类型 | 说明 |
|------|------|------|
| `en` | string | 英文内容 |
| `text` | string | 默认语言内容 |
| `language_name` | object | 各语言内容，key 为语言代码（fr/ko/ja/de/tw/it/lo/th/cn/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

### 图片字段说明

`home_image`、`coll_image`、`page_image`、`blog_image` 为图片路径：

- 如果图片值**不是 `http` 开头**，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
- 图片上传可通过 [图片-上传图片](../base-images/upload.md) 接口。

## 注意

1. `app_secret` 返回时脱敏显示（如 `b4375e10ff************5700697a4f`）。
2. 本接口与 [微信h5登录与分享-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置（AppSecret 已脱敏，可直接回传），修改后再调用保存配置接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-wechat/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

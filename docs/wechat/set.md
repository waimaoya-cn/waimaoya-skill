# 微信h5登录与分享-保存配置

> 路径：`POST /api/skill/addons-wechat/set`
> 保存微信 H5 登录与分享插件的配置信息（微信公众号 AppId/AppSecret、登录/分享开关、各页面分享内容）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `app_id` | string | 是 | 微信 App ID |
| `app_secret` | string | 是 | 微信 App Secret |
| `is_h5_login` | int | 是 | H5 微信登录：1开启，2关闭 |
| `is_h5_share` | int | 是 | H5 微信分享：1开启，2关闭 |
| `home_title` | object | 是 | 分享首页-标题，支持多语言 |
| `home_desc` | object | 是 | 分享首页-描述，支持多语言 |
| `home_image` | string | 否 | 分享首页-图片 |
| `coll_desc` | object | 否 | 分享专辑页-描述，支持多语言 |
| `coll_image` | string | 否 | 分享专辑页-图片 |
| `page_image` | string | 否 | 分享自定义页-图片 |
| `blog_image` | string | 否 | 分享博客文章页-图片 |

### 多语言字段结构

`home_title`、`home_desc`、`coll_desc` 均为多语言字段，结构如下：

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `en` | string | 否 | 英文内容 |
| `text` | string | 否 | 默认语言内容 |
| `language_name` | object | 否 | 各语言内容，key 为语言代码（fr/ko/ja/de/tw/it/lo/th/cn/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

### 图片字段说明

`home_image`、`coll_image`、`page_image`、`blog_image` 为图片路径：

- 如果图片值**不是 `http` 开头**，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
- 图片上传可通过 [图片-上传图片](../base-images/upload.md) 接口。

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

1. 本接口保存时**未提交的字段保持原值**；例外是 `is_h5_login`、`is_h5_share` 未提交时会被置为 2（关闭），务必显式传这两个字段。建议先调用 [获取配置](./get.md) 获取当前配置，修改后再提交，避免误关闭开关。
2. **必填字段**：app_id（微信 App ID）、app_secret（微信 App Secret）、is_h5_login（H5 微信登录）、is_h5_share（H5 微信分享）、home_title（分享首页-标题）、home_desc（分享首页-描述）。
3. `app_id` / `app_secret` 需在微信公众号平台获取。
4. 开启 H5 登录（`is_h5_login` 传 1）后，用户使用微信访问商城时可将账号绑定当前微信，绑定后静默登录。
5. 开启 H5 分享（`is_h5_share` 传 1）后，首页、专辑页、商品详情页、自定义页、博客专辑页、博客文章页均可分享。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-wechat/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "app_id": "wxb508f3849c440445",
  "app_secret": "b4375e10ff************5700697a4f",
  "is_h5_login": 1,
  "is_h5_share": 1,
  "home_title": {
    "en": "home title",
    "text": "首页分享标题",
    "language_name": {
      "fr": "Page d'\''accueil Partager le titer",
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
      "fr": "Page d'\''accueil Partager la description",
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
      "fr": "Description du partage d'\''album",
      "ko": "앨범 공유 설명",
      "ja": "アルバムシェアの説明",
      "de": "Album teilen Beschreibung",
      "tw": "專輯分享描述",
      "it": "Descrizione della condivisione dell'\''album",
      "lo": "ໂປຣເເກຣມແກ້ໄຂ",
      "th": "คำอธิบายการแชร์อัลบั้ม",
      "cn": "专辑分享描述",
      "en": "Album Sharing Description"
    }
  },
  "coll_image": "/product/15/image/2023/08/16/f8d86e212801126436c87cfee12f6e69.webp",
  "page_image": "/product/15/image/2023/08/16/8ec59f30137056e43bf2b03191764b22.webp",
  "blog_image": "/product/15/image/2023/08/16/b9d671e4242f7d56a29000249673060e.webp"
}'
```

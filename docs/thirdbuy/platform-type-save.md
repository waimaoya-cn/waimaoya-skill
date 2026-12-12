# 电商平台导流-平台类型-保存

> 路径：`POST /api/skill/addons-thirdbuy/save-platform-type`
> 保存自定义平台类型（新增或更新）。**自定义平台**可以进行保存，**系统平台不可以保存**。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 自定义平台类型 ID，**更新时必传**，新增时无需传递 |
| `name` | string | 是 | 平台名称 |
| `code` | string | 是 | 平台简码 |
| `logo` | string | 是 | 平台 logo。如果图片值不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到图片的完整 URL；如果想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md) 接口 |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `name`、`code`、`logo` 均为必填。
2. `id` 用于更新：修改已有自定义平台时传该平台类型的 ID（可通过 [电商平台导流-平台类型-列表](./platform-type-list.md) 获取）；新增时省略 id 即可。
3. logo 为相对路径时，通过 [得到网站基础URL](../shop-info/site_base_url.md) 的 `api_base_url` 拼接得到完整 URL。
4. 图片上传使用 [图片-上传图片](../base-images/upload.md) 接口。
5. 系统平台（amazon、jd 等内置平台）不可以保存，该接口仅用于自定义平台。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/save-platform-type' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 15,
  "code": "kakobuy",
  "name": "Kakobuy",
  "logo": "/custom_24/15/image/2025/08/19/c346190bc414da6623acb58a318bd247.png"
}'
```

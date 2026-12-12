# 节日装扮-详情

> 路径：`GET /api/skill/addons-atmosphere/info`
> 根据节日装扮 ID 获取单个节日装扮的完整详情（含头饰图片、飘落动画、显示条件等全部配置）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 节日装扮 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 12,
    "shop_id": 15,
    "status": 1,
    "title": "最新",
    "begin_at": "2025-12-16 00:00:00",
    "end_at": "2026-02-05 23:00:00",
    "image_fixed": {
      "header_left": "/custom_21/15/image/2025/02/18/99563ef25758454ce08304a822952b29.png",
      "header_middle": "/custom_21/15/image/2025/02/18/a48382dfb39b7788c4ef0144df976b98.png",
      "header_right": "/custom_21/15/image/2025/02/18/d04eb444c077c102e4dbf0a97ead3226.png",
      "footer_left": "/custom_21/15/image/2025/02/18/d0d0435e1ed974d89fd870a2e8eb73f8.png",
      "footer_middle": "/custom_21/15/image/2025/02/18/79fdc348ecb2e9f07633468a6f2492d8.png",
      "footer_right": "/custom_21/15/image/2025/02/18/bb0ac2bfe928c87ccd4d6967341e5131.png"
    },
    "image_falling": {
      "img1": "/custom_21/15/image/2025/02/18/9734b53a5e83ce28d210f840a57b7c19.png",
      "img2": "/custom_21/15/image/2025/02/05/20344c00c7a02fad2901f6d3beadb6a5.png",
      "img3": "/custom_21/15/image/2025/02/18/c995a9faeb36d1fa562ebe395f5523f9.png"
    },
    "falling_density_type": 2,
    "device": [1, 2, 3],
    "show_page_type": 2,
    "show_page_value": ["home"],
    "show_count_type": 3,
    "hidden_type": 1,
    "hidden_value": "120",
    "created_at": "2025-02-20 08:52:14",
    "updated_at": "2026-08-03 22:40:14"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 节日装扮详情 |
| `data.id` | int | 节日装扮 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.title` | string | 方案名称 |
| `data.begin_at` | string | 活动开始时间 |
| `data.end_at` | string | 活动结束时间 |
| `data.image_fixed` | object | 网站头部/底部头饰图片配置 |
| `data.image_fixed.header_left` | string | 头部-图片-位置：左边 |
| `data.image_fixed.header_middle` | string | 头部-图片-位置：中间 |
| `data.image_fixed.header_right` | string | 头部-图片-位置：右边 |
| `data.image_fixed.footer_left` | string | 底部-图片-位置：左边 |
| `data.image_fixed.footer_middle` | string | 底部-图片-位置：中间 |
| `data.image_fixed.footer_right` | string | 底部-图片-位置：右边 |
| `data.image_falling` | object | 特殊效果-飘落动画图片配置 |
| `data.image_falling.img1` | string | 飘落动画-图片1 |
| `data.image_falling.img2` | string | 飘落动画-图片2 |
| `data.image_falling.img3` | string | 飘落动画-图片3 |
| `data.falling_density_type` | int | 动画密度：1紧凑，2常规，3稀疏 |
| `data.device` | array | 显示端口：1PC端，2移动端，3平板电脑（可多选） |
| `data.show_page_type` | int | 显示页面类型：1全部页面，2指定页面 |
| `data.show_page_value` | array | 指定页面数组（show_page_type=2 时有效） |
| `data.show_count_type` | int | 显示次数：1每次加载都显示，2只显示一次，3一天内只显示一次 |
| `data.hidden_type` | int | 隐藏条件：1一定时间后隐藏，2页面滚动后隐藏 |
| `data.hidden_value` | string | 隐藏条件值：hidden_type=1 为延迟秒数，hidden_type=2 为滚动百分比 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `show_page_value` 的页面类型通过 [页面类型列表](../shop-info/page_types.md) 获取（如 home、product）。
2. `hidden_value` 为字符串类型：hidden_type=1（延迟隐藏）可填 5/10/15/30/60/90/120（秒）；hidden_type=2（滚动隐藏）可填 25/50/75（页面滚动百分比）。
3. 详情接口返回的数据可作为 [节日装扮-保存](./save.md) 请求体的参考。
4. 查询不存在的 `id` 时，接口返回 `code=200` 且 `data=null`（不视为错误）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-atmosphere/info?id=12' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

# 节日装扮-保存

> 路径：`POST /api/skill/addons-atmosphere/save`
> 新增或更新节日装扮。携带 `id` 为更新已有方案，不带 `id` 为新增方案。

## 调用流程

- 新增方案：直接调用本接口，无需携带 `id`。
- 更新方案：建议先调用 [节日装扮-详情](./info.md) 获取方案完整数据，在返回数据基础上修改需要变更的字段后，再调用本接口（携带 `id`）提交，避免直接携带部分字段更新导致未传字段被重置。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 节日装扮 ID，**更新时必传**，新增时无需传递 |
| `title` | string | 是 | 方案名称 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `begin_at` | string | 是 | 活动时间-开始区间，如 `2025-12-17 16:30:32` |
| `end_at` | string | 是 | 活动时间-结束区间，如 `2025-12-24 00:00:00` |
| `image_fixed` | object | 是 | 网站头部-页面头饰图片配置 |
| `image_fixed.header_left` | string | 是 | 头部-图片-位置：左边 |
| `image_fixed.header_middle` | string | 是 | 头部-图片-位置：中间 |
| `image_fixed.header_right` | string | 是 | 头部-图片-位置：右边 |
| `image_fixed.footer_left` | string | 是 | 底部-图片-位置：左边 |
| `image_fixed.footer_middle` | string | 是 | 底部-图片-位置：中间 |
| `image_fixed.footer_right` | string | 是 | 底部-图片-位置：右边 |
| `image_falling` | object | 否 | 特殊效果-飘落动画图片配置（选填；填写时须为对象） |
| `image_falling.img1` | string | 否 | 飘落动画-图片1 |
| `image_falling.img2` | string | 否 | 飘落动画-图片2 |
| `image_falling.img3` | string | 否 | 飘落动画-图片3 |
| `falling_density_type` | int | 是 | 动画密度：1紧凑，2常规，3稀疏 |
| `show_page_type` | int | 是 | 显示页面类型：1全部页面，2指定页面 |
| `show_page_value` | array | 条件必填 | 指定页面数组（show_page_type=2 时有效），页面类型参看 [页面类型列表](../shop-info/page_types.md) |
| `device` | array | 是 | 显示端口：1PC端，2移动端，3平板电脑。可以多选，数组格式 |
| `show_count_type` | int | 是 | 显示次数：1每次加载都显示，2只显示一次，3一天内只显示一次 |
| `hidden_type` | int | 是 | 隐藏条件：1一定时间后隐藏，2页面滚动后隐藏 |
| `hidden_value` | string | 是 | 隐藏条件值（必填），见下方说明 |

### hidden_value 说明

| hidden_type | 含义 | 可填写值 |
|------|------|------|
| 1 | 一定时间后隐藏（延迟 x 秒） | 5、10、15、30、60、90、120 |
| 2 | 页面滚动后隐藏（滚动百分比触发） | 25、50、75（25 代表页面滚动 25% 触发） |

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-atmosphere/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 12,
  "title": "最新",
  "status": 2,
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
  "show_page_type": 2,
  "show_page_value": ["home"],
  "device": [1, 2, 3],
  "show_count_type": 3,
  "hidden_type": 1,
  "hidden_value": "120"
}'
```

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 12,
    "shop_id": 15,
    "status": 2,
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
| `data` | object | 保存后的节日装扮完整数据 |
| `data.id` | int | 节日装扮 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [节日装扮-详情](./info.md) 的 data 字段一致。

## 注意

1. **一个时间段内只能有一个节日装扮**，不可以 2 个活动有时间重叠。开启（`status=1`）时若时间与其他开启方案重叠，保存会失败，返回 `code=108701006`（活动方案时间冲突）。
2. `begin_at`、`end_at` 必填。注意：时间先后关系仅在开启（`status=1`）时校验，`status=2` 时即使 `begin_at` 晚于 `end_at` 也能保存成功，请自行确保 `begin_at` 早于 `end_at`。
3. `show_page_value` 的页面类型通过 [页面类型列表](../shop-info/page_types.md) 获取（show_page_type=2 时必填）。
4. `device` 为数组，可多选（1PC端，2移动端，3平板电脑）。
5. `hidden_value` 为字符串且必填：hidden_type=1 填延迟秒数（5/10/15/30/60/90/120）；hidden_type=2 填滚动百分比（25/50/75）。
6. 图片路径如果非 http 开头，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
7. 如果想要图片上传，可以通过api:[图片-上传图片](../base-images/upload.md)

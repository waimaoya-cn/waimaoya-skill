# 商品视频-保存配置

> 路径：`POST /api/skill/addons-prodvideo/set`
> 保存「商品视频」插件的配置信息。商品添加视频后，在前台商城商品详情页进行播放，更全面地介绍商品。在应用中心点击商品视频应用，即可进入配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件：商品视频，开启状态，`1` 开启，`2` 关闭。关闭时商城商品详情页不展示视频 |
| `play_type` | int | 是 | 播放类型：`1` 点击播放，`2` 鼠标移入播放，`3` 代表自动播放。播放类型，指的是商品上传视频后，在前台商城商品详情页，商品的视频播放的方式类型 |
| `size` | string | 是 | 图标大小，通过 [商品视频-图标大小-下拉条](./image-icon-size.md) 进行选择 size |
| `position` | string | 是 | 图标所在的位置，通过 [商品视频-图标位置-下拉条](./image-icon-position.md) 进行选择位置 |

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
| `message` | string | 执行结果的文字描述 |
| `data` | Array | 保存成功时返回空数组 `[]` |

## 附加表格（枚举/配置）

| 值 | 说明 |
|------|------|
| `top_left` | 上左 |
| `top_middle` | 上中 |
| `top_right` | 上右 |
| `middle_left` | 中左 |
| `middle_middle` | 中中 |
| `middle_right` | 中右 |
| `bottom_left` | 下左 |
| `bottom_middle` | 下中 |
| `bottom_right` | 下右 |

| 值 | 说明 |
|------|------|
| `small` | 小 |
| `middle` | 中 |
| `large` | 大 |

## 注意
1. 本 API 与 [商品视频-获取配置](./get.md) 配对使用，建议先通过获取配置接口拿到当前配置，修改后整体提交。
2. `size` 和 `position` 的取值分别通过 [商品视频-图标大小-下拉条](./image-icon-size.md) 和 [商品视频-图标位置-下拉条](./image-icon-position.md) 接口获取。
3. 视频显示的前置条件：商品视频-配置的状态为开启，且在商家端后台商品编辑中为商品上传了视频。一个商品可以选择多个视频。
4. `status`、`play_type` 缺省时接口会使用默认值（`status` 默认 2=关闭、`play_type` 默认 1=点击播放），提交时请务必显式传全部 4 个字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodvideo/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "play_type": 3,
    "size": "middle",
    "position": "middle_middle"
}'
```

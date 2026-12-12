# 商品视频-获取配置

> 路径：`GET /api/skill/addons-prodvideo/get`
> 获取「商品视频」插件的配置信息。商品添加视频后，在前台商城商品详情页进行播放，更全面地介绍商品。在应用中心点击商品视频应用，即可进入配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "size": "middle",
        "position": "middle_middle",
        "play_type": 3
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 插件：商品视频，开启状态，`1` 开启，`2` 关闭。关闭时商城商品详情页不展示视频 |
| `data.play_type` | int | 播放类型：`1` 点击播放，`2` 鼠标移入播放，`3` 代表自动播放。播放类型，指的是商品上传视频后，在前台商城商品详情页，商品的视频播放的方式类型 |
| `data.size` | string | 图标大小，通过 [商品视频-图标大小-下拉条](./image-icon-size.md) 进行选择 size |
| `data.position` | string | 图标所在的位置，共 9 种选择（九宫格），通过 [商品视频-图标位置-下拉条](./image-icon-position.md) 进行选择位置 |

## 注意
1. 本 API 与 [商品视频-保存配置](./set.md) 配对使用，获取配置后可修改参数再调用保存配置接口提交。
2. 视频显示的前置条件：商品视频-配置的状态为开启，且在商家端后台商品编辑中为商品上传了视频。当你在商品视频-配置进行了状态开启，编辑商品-上传视频为这个商品设置了视频，那么在该页面就会显示出来视频图标，用户点击该视频图标，即可播放商品视频。
3. 一个商品可以选择多个视频。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodvideo/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

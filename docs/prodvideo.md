# 商品视频 (ProdVideo)

> 子文档目录：`docs/prodvideo/`。
> 插件：Addons Prodvideo — 商品详情页视频播放。

## 概念

商品添加视频后，前台商品详情页展示视频播放图标，用户点击（或按配置的播放类型）播放。

## 使用流程

```
get（当前配置）→ positions/sizes（取可选值）→ set 保存（全量提交）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-prodvideo/get` | GET | [get](./prodvideo/get.md) |
| 保存配置 | `/api/skill/addons-prodvideo/set` | POST | [set](./prodvideo/set.md) |
| 图标位置下拉 | `/api/skill/addons-prodvideo/positions` | GET | [image-icon-position](./prodvideo/image-icon-position.md) |
| 图标大小下拉 | `/api/skill/addons-prodvideo/sizes` | GET | [image-icon-size](./prodvideo/image-icon-size.md) |

## 注意事项

1. `size`/`position` 取值**必须来自** sizes/positions 接口，勿自行编造（position 为九宫格 9 种、size 为 3 种）。
2. 播放类型：`1` 点击，`2` 鼠标移入，`3` 自动。
3. 商品视频本体在商品编辑中上传（非本插件 API）。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 图片格式转webp (ImageToWebp)

> 子文档目录：`docs/imagetowebp/`。
> 插件：Addons ImageToWebp — 将 png、jpg 图片转换为 webp（更小体积、保持高质量）。

## 概念

两个能力：

1. **上传自动转换**：开启后，上传 png/jpg 图片自动转为 webp（配置质量）。
2. **Add Task 批量转换**：将已有商品的图片（仅支持 jpg、png）批量转为 webp。

## Cloudflare Pro 注意事项

若使用 Cloudflare Pro（付费）并开启了 CF Pro 的图片自动转 webp，**不要**再开启本插件自动转换/提交 task，否则可能冲突；确需转换请先关闭 CF Pro 自动转 webp。

## 关键字段

| 字段 | 说明 |
|------|------|
| `auto_status` | 上传自动转 webp：1开启 2关闭 |
| `quality` | 图片质量 10-100，越大质量越高（体积越大） |
| `product_type` | Add Task 商品选择：1全部 2专辑 3指定商品 |
| `product_value` | 商品范围值（2=专辑id数组，3=商品id数组，1=空数组） |
| `origin_image_is_delete` | 原始图片是否删除：1是 2否 |

## 使用流程

```
配置：get → set（auto_status + quality，两个字段必须一起传）
批量转换：add-task（product_type + product_value + origin_image_is_delete）
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-imagetowebp/get` | GET | [get](./imagetowebp/get.md) |
| 保存配置 | `/api/skill/addons-imagetowebp/set` | POST | [set](./imagetowebp/set.md) |
| Add Task | `/api/skill/addons-imagetowebp/add-task` | POST | [add-task](./imagetowebp/add-task.md) |

## 注意事项

1. **set 为全量覆盖（实测）**：只传 auto_status 时 quality 会被重置为默认 90，两个字段必须一起传。
2. `quality` 越界（≤0 或 >100）会被重置为 90（实测确认）。
3. add-task 仅支持 jpg/png；`product_type=1` 影响全部商品、`origin_image_is_delete=1` 删除原图，均需谨慎。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

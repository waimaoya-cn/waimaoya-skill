# 专辑商品动态排序 (CollSort)

> 子文档目录：`docs/collsort/`。
> 插件：Addons Collsort — 通过前台 URL 参数 `showspu` 动态置顶专辑商品，实现同一专辑对不同广告展示不同排序。

## 概念

商家端可对专辑商品置顶，但同一专辑页多个广告想要不同商品排第 1/2 位时，可借助本插件：访问带参数的 URL，专辑页商品按参数顺序动态置顶。

## URL 参数格式

`?showspu=aaaa,bbbb,cccc`（**固定参数 key，必须为 showspu**）

- spu=aaaa 的商品显示在第 1 位，bbbb 第 2 位，cccc 第 3 位
- 示例：`https://your-store.example/collections/shoes?showspu=aaaa,bbbb,cccc`

**localStorage 记忆**：顾客访问带 showspu 参数的 URL 后，值存入浏览器 localStorage；之后通过菜单链接重新进入专辑页（URL 不带参数）时，系统自动从 localStorage 取值并生效。

## 使用流程

1. [get](./collsort/get.md) 获取当前状态 → [set](./collsort/set.md) 开启插件（status=1）。
2. 前台访问带 `?showspu=...` 的专辑 URL 生效。

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-collsort/get` | GET | [get](./collsort/get.md) |
| 保存配置 | `/api/skill/addons-collsort/set` | POST | [set](./collsort/set.md) |

## 注意事项

1. `showspu` 为固定参数 key，必须使用该 key 才有效。
2. **set 的 status 只应传 1/2**：API 实测不校验取值范围（传 3 会被原样保存），非法值会破坏前台排序功能。
3. 先 get 再 set（配对使用）。
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

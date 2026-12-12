# 购物车悬浮栏 (FixedCart)

> 子文档目录：`docs/fixedcart/`。
> 插件：Addons Fixedcart — 商品详情页底部固定「加入购物车/立即购买」按钮。

## 概念

商品详情页下拉到描述部分时顶部购物车按钮被隐藏，悬浮栏把加购/立即购买按钮**固定在底部**，方便顺畅下单。

## 使用流程

```
get（当前配置）→ set 保存
```

## API 一览

| 操作 | 路径 | 方法 | 详见 |
|------|------|:---:|------|
| 获取配置 | `/api/skill/addons-fixedcart/get` | GET | [get](./fixedcart/get.md) |
| 保存配置 | `/api/skill/addons-fixedcart/set` | POST | [set](./fixedcart/set.md) |

## 注意事项

1. ⚠️ **set 缺省即重置**：未提交字段会被重置（实测确认），必须完整提交所有字段（先 get 拿底本）。
2. client_type：1 PC+手机 / 2 PC / 3 移动端。
2. click_type：1 加入购物车 / 2 直接购买。
3. color_info 在 color_type=2 时必填（8 个颜色字段）。
4. pc_type / h5_type 各 1/2/3 选一。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件

# 专辑商品动态排序（collsort）

> 分类：plugin ｜ 关键词：专辑商品动态排序、进而决定将那几个商品置顶、基础配置

> 店铺类型：B2C ｜ 类型：功能增强 ｜ addons_type=1

## 功能简介

通过在专辑url中加入showspu参数，进而决定将那几个商品置顶

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/collsort/setting` | 基础配置 |

## 操作步骤

### 说明

> 在商家端后台，专辑页面，可以对商品进行置顶操作，对于同一个专辑页面，多个不同的广告，想要不同的商品放到第1，2的位置，通过本插件可以通过url参数的方式，对专辑里面的商品进行动态排序

### 专辑商品动态排序

1.商家端后台，进入插件，将配置进行开启

2.通过参数进行动态排序。
- URL参数格式：showspu=aaaa,bbbb,cccc
- aaaa,bbbb,cccc是spu的值。加入后，spu值为aaaa的商品将显示在第1的位置，bbbb的商品将显示在第2的位置。您可以根据运营的需要，通过url参数的方式，动态的将某几个商品置顶。

3.前台页面打开某个专辑页面，譬如：https://your-store.example/collections/shoes

如果第1页存在3个商品，spu分别为aaaa,bbbb,cccc，那么访问url：`https://your-store.example/collections/shoes?showspu=aaaa,bbbb,cccc`,
这三个商品将显示到前3位

4.对于url参数`?showspu`，为了计算方便，是固定的，必须使用这个参数key才有效

5.顾客访问带有showspu参数的url，该值会存储到浏览器的localstorage，当顾客访问其他的页面，然后通过点击菜单链接重新进入商品专辑页面，url中是不带`?showspu=`的
，系统会从localStorage查找值，如果存在，效果和url中存在`?showspu=`的效果是一样的。


## 常见问题

- 问url：`https://your-store.example/collections/shoes?showspu=aaaa,bbbb,cccc`,
- 问带有showspu参数的url，该值会存储到浏览器的localstorage，当顾客访问其他的页面，然后通过点击菜单链接重新进入商品专辑页面，url中是不带`?showspu=`的

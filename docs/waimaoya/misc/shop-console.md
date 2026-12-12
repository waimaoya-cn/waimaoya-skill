# shop-console

> 分类：misc ｜ 关键词：shop、console、waimaoya刷新全部缓存、重置超级账户密码

## waimaoya刷新全部缓存

### 说明

> 当系统因为缓存问题而无法执行等等一些问题，您可以通过命令行入口进行缓存的刷寻

### waimaoya刷新全部缓存

在waimaoya的根目录执行脚本:

```
./yii system/reflush-cache
```

执行结果如下：

```
[root@iZ949k2d51zZ waimaoya]# ./yii system/reflush-cache
OK
```


## 修改商家端和服务端url后缀

### 说明

> 商家端和服务端的后台url后缀，为了安全，将后台路径保护起来，您可以自定义URL访问后缀。

### 更改waimaoya的商家端和服务端url后缀

waimaoya系统都是需要套cloudflare的，因此更改后台的后缀也需要遵从一定的规则，避免被cf缓存内容
- 详细参看: [cloudflare如何配置URL后缀](./cloudflare.md)


## 重置超级账户密码

### 说明

> 当您忘记了超级账户的密码，您可以通过该命令行重置一下密码，然后进入服务端后台进行密码的修改

### waimaoya 重置超级账户密码

在waimaoya的根目录执行脚本

```
./yii system/init-admin-password
```

执行结果如下：

```
[root@iZ949k2d51zZ waimaoya]# ./yii system/init-admin-password

 Account: admin
 New Password: waimaoya123

```

使用该密码登录waimaoya的后台，然后修改您的密码（！！切记更改密码）

## 相关功能

- [cloudflare如何配置URL后缀](./cloudflare.md) — cf saas模式，添加域名报错：A CNAME record with that host already exists.


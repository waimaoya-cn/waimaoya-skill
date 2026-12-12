# build

> 分类：ops ｜ 关键词：build、如何购买&搭建代理服务器

## 如何购买&搭建代理服务器

### 关于代理

一般来说，可以购买代理，比较的安全，譬如：[https://proxy2.webshare.io/](https://proxy2.webshare.io/),
需要注意，购买的时候，需要选择：`Dedicated Proxy`

您也可以自己搭建代理，下面是搭建的教程，需要注意的是，这种方式，一个服务器只能搭建一个ip的代理，无法多个，因此成本还是比较高。

### 搭建代理

**安装 x-ui**：（github地址：https://github.com/vaxilu/x-ui）

1.在linux，通过命令行安装x-ui

```
bash <(curl -Ls https://raw.githubusercontent.com/vaxilu/x-ui/master/install.sh)
```

执行后，将会在线自动安装x-ui，非常方便 。在安装过程中，需要您设置端口，账号密码,下面是安装过程的详细(譬如：下面我设置的账户为waimaoya，密码为waimaoya123!s, 端口为9090）

2.执行完成后，安装完成。执行下面的命令行，设置开机启动

```
x-ui enable
```

执行命令行详细

```
[root@vultr ~]# x-ui enable

…（完整内容见源文档）


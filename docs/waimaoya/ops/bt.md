# bt

> 分类：ops ｜ 关键词：bt、宝塔、添加商家独立站域名、nginx、access、log格式以及查看、独服、配置、独立服务器商、服务器配置

## 宝塔-添加商家独立站域名

### 说明

> 当您想为每一个商家独立站，设置一个单独的域名，那么，您需要在nginx里面做指向，通过宝塔面板，可以很方便的添加域名

首先，您需要将您的域名解析到您的服务器的ip

### 为站点添加域名

1.进入宝塔，点击网站菜单，在站点列表中，点击设置按钮

填写要添加的域名，完成后，点击添加按钮。

这样就完成了


## nginx access log格式以及查看

### 说明

> 在宝塔面板中，如果配置access log

### nginx更改配置

宝塔的nginx 的 access log日志，默认不显示域名，可以进行一下更改

1.软件商店，打开nginx。加入代码块

```
log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for" "$host"';
```

保存，重启nginx

2.网站，点击站点，进入站点

```
access_log  /www/wwwlogs/www.xxxxx.com.log main;

…（完整内容见源文档）


## 独服-配置

### 说明

> 独立服务器的配置比较高，可以配置一下参数，提升性能


## 独立服务器商

### 说明

> 对于玩站群的用户，搭建几十个，几百个站点，可以考虑购买独立服务器。独立服务器一般都是独立的硬件，独立的带宽，高峰期稳定

### 关于独立服务器

1.购买独立服务器，尽量不要购买做vps的服务商，而是购买做独服的。

2.vps超售重灾区，机房的带宽是固定的，vps同机房的话你就是要和几千人搞带宽竞技场，带宽
肯定会大幅度缩水，硬件也会缩水。高峰期更为严重，带宽严重缩水。

3.譬如：contabo，价格低的离谱，24核cpu，120内存，1gbps带宽，才100美金/月。带宽严重缩水。
真正的独服，这个配置至少200美金/月以上。


## 服务器配置


## 宝塔-安装ssl证书

### 说明

> 如何使用宝塔快速的安装ssl证书

**强烈建议使用CF配置ssl证书，不要使用宝塔来配置ssl证书，对于多个域名，宝塔配置的ssl存在多个域名公用一个证书的问题，
容易网站被关联，强烈建议您使用CF配置ssl证书。**

**！！！！强烈建议您使用CF配置ssl证书。！！！！**

**！！！！强烈建议您使用CF配置ssl证书。！！！！**

**！！！！强烈建议您使用CF配置ssl证书。！！！！**

参看：cloudflare配置CDN+SSL+代理

### 安装ssl证书（文件验证，不支持通配符）

1.在网站部分，点击设置按钮

2.如下图，点击申请按钮

这个过程中得等待几分钟，

打开强制ssl，当访问http://www.xxxx.com 自动跳转到 https://www.xxxx.com

然后可以访问域名试试，如果不能访问，请检查  443端口  80端口 是否开启


## 宝塔海外版-安装ssl证书

### 说明

**强烈建议使用CF配置ssl证书，不要使用宝塔来配置ssl证书，对于多个域名，宝塔配置的ssl存在多个域名公用一个证书的问题，
容易网站被关联，强烈建议您使用CF配置ssl证书。**

**！！！！强烈建议您使用CF配置ssl证书。！！！！**

**！！！！强烈建议您使用CF配置ssl证书。！！！！**

**！！！！强烈建议您使用CF配置ssl证书。！！！！**

参看：cloudflare配置CDN+SSL+代理

### 安装Lets Encrypt

点击Apply and open

安装完成

您可以点击这里，访问http，强制跳转到https


## 宝塔海外版部署

### 说明

> 一般海外主机，安装宝塔海外版，更适合一些，安装速度也比较快

### 安装宝塔海外版

宝塔海外版官方文档（需要搭梯子才能访问）：http://www.aapanel.com/new/download.html#install

安装宝塔，需要全新的主机（刚购买没有安装任何软件）

下面是详细步骤：

1.命令行安装：

```
yum install -y wget && wget -O install.sh http://www.aapanel.com/script/install_6.0_en.sh && bash install.sh aapanel
```

2.安装完成后，在命令行：

```
aaPanel Internet Address: https://47.254.31.120:7800/6913c437
aaPanel Internal Address: https://172.19.254.136:7800/6913c437

…（完整内容见源文档）


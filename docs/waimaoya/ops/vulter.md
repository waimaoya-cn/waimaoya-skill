# vulter

> 分类：ops ｜ 关键词：vulter、vultr如何购买服务器、vultr、centos7、无法使用yum

## vultr如何购买服务器

### 准备工作

一：在购买服务器之前，您需要先了解一下waimaoya对服务器的要求：[WaiMaoYa 准备工作](./install.md)

### vultr

1.登录官网：[www.vultr.com](https://www.vultr.com), 注册账户，登录

中间会需要邮件激活，可能有的账户需要审核，需要等待几个小时，有的不需要审核等，如果出现问题，仔细看提示

2.登录账户后，进入管理后台

账户充值，支持支付宝，visa国际信用卡，paypal等

3.充值后，您的账户里面就会显示余额

4.购买服务器

点击右上角的`Deploy+按钮`

5.进入服务器配置部分

5.1您可以根据自己的需要，勾选相应的配置，下面是我选择的一种，仅供参考（我下面选择的是共享性CPU，因此价格能低一点，您可以根据需要选择其他的配置）

5.2选择服务器所在的国家

5.3选择操作系统

5.4选择配置

5.5备份，以及其他选项

5.6点击Deploy Now按钮，进行创建

…（完整内容见源文档）


## vultr centos7 无法使用yum

### 说明

vultr主机，新配置后，yum update 报错

```
[root@vultr ~]# yum update
Loaded plugins: fastestmirror, post-transaction-actions
Loading mirror speeds from cached hostfile
Could not retrieve mirrorlist http://mirrorlist.centos.org/?release=7&arch=x86_64&repo=os&infra=stock error
14: curl#6 - "Could not resolve host: mirrorlist.centos.org; Unknown error"

 One of the configured repositories failed (Unknown),

…（完整内容见源文档）

### 解决

从 2024 年 7 月 1 日起，在 CentOS 7 上，请切换到 Vault 存档存储库

```
vi /etc/yum.repos.d/CentOS-Base.repo
```

复制/粘贴以下内容并注意您的操作系统版本。如果需要，请更改。此配置中的版本为 7.9.2009：

```
[base]
name=CentOS-$releasever - Base
baseurl=http://vault.centos.org/7.9.2009/os/$basearch/
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-CentOS-7

[updates]
name=CentOS-$releasever - Updates
baseurl=http://vault.centos.org/7.9.2009/updates/$basearch/

…（完整内容见源文档）

## 相关功能

- [WaiMaoYa 准备工作](./install.md) — WaiMaoYa 环境配置-手动（不推荐！）


# system

> 分类：ops ｜ 关键词：system

## WaiMaoYa日志log体系

### 关于系统日志

一：系统日志分为2个部分：
- 系统功能日志
- Task脚本输出日志

1.系统功能日志
- 网站运行，包括前台，后台，脚本端，执行功能，在代码层面，加入的日志打印代码
- 譬如：`Yii::$service->log->info('companyContactGroups --------------------------XXXXXXXXXXXXXXXXXX');`
- 某些时候，支付出现问题，或者商品导入出现问题，就可以通过日志打点排查问题
- 功能日志存放文件夹：`runtime/logs/`

2.Task脚本输出日志
- task的执行，都是通过linux的cron执行的
- 譬如：处理task的cron命令：`*/2 * * * * /usr/bin/flock -xn locks/processTask.lock -c '/bin/bash  shell/processTask.sh >>  logs/processTask.log 2>&1'`

…（完整内容见源文档）

### 类型一：系统功能日志

对于waimaoya系统功能逻辑执行，需要记录一下数据，方便排查问题，譬如：订单支付，商品导入

在代码层面，提前加入代码进行输入到相应的日志文件，譬如：`Yii::$service->log->info('companyContactGroups --------------------------XXXXXXXXXXXXXXXXXX');`

系统功能日志类型：
- 1.常规日志-info，文件路径为：runtime/logs/waimaoya-info-2025-12-10.log
- 2.支付日志-payment，文件路径为：runtime/logs/waimaoya-payment-2025-12-10.log

进入到：`runtime/logs/`文件夹,将看到这些日志文件列表


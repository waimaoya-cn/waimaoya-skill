# cron

> 分类：ops ｜ 关键词：cron、WaiMaoYa、CRON不执行的原因

## WaiMaoYa CRON不执行的原因

### WaiMaoYa CRON不执行的原因

cron不执行，进行排查问题的步骤：

1.进入linux终端，执行`crontab -e`

如果出现下面的内容，则说明没问题

```
SHELL=/bin/bash
PATH=/sbin:/bin:/usr/sbin:/usr/bin
MAILTO=root
HOME=/www/wwwroot/www.waimaoya.cn/task

*/2 * * * * /usr/bin/flock -xn locks/processTask.lock -c '/bin/bash  shell/processTask.sh >>  logs/processTask.log 2>&1'
*/8 * * * * /usr/bin/flock -xn locks/noRecallOrderSendEmail.lock -c '/bin/bash  shell/noRecallOrderSendEmail.sh >>  logs/noRecallOrderSendEmail.sh 2>&1'

…（完整内容见源文档）


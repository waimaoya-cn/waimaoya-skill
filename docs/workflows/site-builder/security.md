# 智能建站安全控制（v6.0 汇总）

> 外部网站采集与下载的防护统一在此汇总；脚本实现已内置于 site-probe.js / collect-site-images.js / transport.js。

## URL 安全与 SSRF 防护

- 拒绝：localhost / 127.x / 10.x / 172.16-31.x / 192.168.x / 169.254.x / 0.0.0.0 / ::1 / fc:: / fe8-feb::。
- 拒绝非 80/443 端口；DNS 解析后校验 IP（isBlockedUrl）。
- 入口站点、页面抓取、图片下载 URL 均过 SSRF 防护。

## 请求与下载限制

- 页面抓取大小上限 8MB（content-length 预检 + 流式截断）；site-probe 响应上限 2MB；chrome maxBuffer 32MB。
- 图片下载：content-type 必须为 image；文件 ≥1KB；尺寸过滤（min-width/area）；下载并发可配（--dl-jobs）。
- 超时：页面 60s、首页 90s、探测 15-20s、AI/API按实际调用限制；仅安全读取允许有限重试，写入不确定不自动重发。

## 文件与内容安全

- 图片格式白名单：jpg/jpeg/png/webp/avif（gif 谨慎）。
- 下载后处理：透明背景/纯白背景/logo 检测剔除。
- 站点访问：UA 标识、限频（探测 300-600ms）、错误隔离（单站失败不影响整体）。

## 数据安全

- 采集内容清洗：删除品牌/公司名/联系方式/规模等敏感信息（见 custom-pages.md）。
- 不执行未知 JS；仅 Chrome headless 渲染采集；不下载危险文件类型。
- Token/密钥仅存本机共享配置，不入库不入日志。

## 其他

- 构建身份/当前绑定站点核对；新构建显式归档，当前任务保留断点。只读preflight不会修改商城配置。
- 读取失败有限重试，写入结果未知先回读。依赖/证据失效仅影响任务后代，不能全店清空或盲目重跑。

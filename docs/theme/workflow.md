# 模版装修统一执行模型

两个入口共用一条装修管线：独立装修从 docs/theme.md 进入；智能建站由 theme-prepare/theme-finalize 调用，不再询问已确认范围、不创建第二套主题、不重跑前序建站。

1. 识别本次scope、当前店铺和真实theme_id/identity；区分创建和继续。仅要修已有主题就不运行theme-new创建。
2. 核实实际默认语言、业务事实、已授权模板/风格/结构/图片来源和能力。网站语言不跟随聊天语言，AI翻译禁止WaiMaoYa/第三方翻译。Codex 装修开始前先按 [responsive-qa.md](responsive-qa.md) 的必检入口实测 Playwright Skill/MCP 与 Codex Chrome，修复启动或连接故障；图片识别与文字生图直接使用 Codex 原生能力。
3. 按navigation-layout计算导航和卡片承载；足够复用，不够先系统卡再必要自研；结构变化走dev，保留原用户限制。
4. 已授权写入前执行渲染预览就绪检查、快照和最新值比较；不关闭缓存，不把技术 token 当作业务批准。每次查看新架构模版效果前生成签名地址，核对实际页面 active 与本次 key。
5. 创建/导入只做一次，立即保存真实ID；填主题配色/内容与真实选择器。保存后回读，不猜最新ID，不以建站资料缺失反复创建主题。
6. 按workflow-img准备真实素材→商品参考AI生图→WebP/保真压缩→实际视觉审核→共享decoration-assets登记。图片任务退出3后续跑原theme_id，不重新创建。可做部分继续，缺资料在智能建站最终集中补交。
7. 同一字段负责人归并保存首页/header/footer/相关页面；既有卡片/自研卡按同一schema与真实数据检查。
8. 使用responsive-qa做PC/平板/手机真实加载和细节/安全交互；Codex 必须在真实交互 Chrome 中逐段查看导航、主内容、区块标题与页脚。保存问题→修复主题→重新加载→截图和结构复检，直至本轮问题解决；存在未解决问题或连接故障时保持未验收，不得宣称通过。
9. 交付预览与已完成/待资料/未验收区分。智能建站再做整站页面/SEO/GEO/运营收口；独立装修只验本轮受影响范围，不要求建站的研究/商品打标/page-plan/task-state。
10. 发布始终另需用户明确授权；发布后核实实际目标主题、正式域名与缓存，不把预览通过冒充线上通过。

所有运行数据进runtime temp；独立装修用temp/theme-decoration/<theme_id>/，建站用temp/site-builder/，两者都不进入ZIP。独立装修的--assets默认前者；建站显式传--assets=<本轮temp/site-builder/decoration-assets.json>。共同规则不依赖目录里是否碰巧存在旧建站状态，避免相互污染。

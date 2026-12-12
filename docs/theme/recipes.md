# 行业装修配方速查（Recipes）

> 静态配方 = 文档知识，**不受规则零"禁止携带记忆"限制**。装修/开发前先查本表，再细化。
> 推荐模版以 `samples/*/_index.json` + `sample_data.json`（best_for/color_palette）为准，本表是快捷入口。

## B2C（new_default_theme，40 个模版）

| 行业 | 推荐模版 | 配色方向 | 文案要点 | 图片要点 |
|------|---------|---------|---------|---------|
| 服装/女装 | boutique · parade | 时尚/轻奢、亮色 | 款式/材质/穿搭场景/尺码 | 3:4 竖图 + lookbook |
| 海边/度假 | **surfboard** | 暖白/海蓝/珊瑚 | 度假/轻盈/防晒/泳衣外穿 | 大图横幅 + 方形产品图 |
| 箱包 | bags | 时尚/简约 | 材质/容量/通勤/收纳 | 正方形产品图 |
| 母婴 | baby | 粉嫩/柔和 | 安全/舒适/亲子 | 暖色调场景 |
| 家居/陶瓷 | ceramic · grove | 自然/温暖 | 工艺/材质/生活方式 | 场景图 |
| 电子/3C | electronic · keyboard · pod | 科技蓝灰/黑 | 参数/性能/对比/升级 | 深色背景产品图 |
| 健身/运动 | gym | 黑底/荧光 | 训练效果/突破/装备 | 高对比运动图 |
| 珠宝/首饰 | jewelry · sapphire | 黑白金/蓝 | 工艺/设计/档次/寓意 | 特写 + 暗底 |
| 手表/腕表 | watch | 极简/黑 | 工艺/机芯/品位 | 1:1 特写 |
| 咖啡/餐饮 | coffee | 米色/暖 | 风味/产地/体验 | 氛围场景 |
| 宠物 | pet | 自然/暖 | 健康/陪伴/用品 | 萌宠场景 |
| 运动鞋/潮牌 | sneaker | 潮流/活力 | 设计/缓震/街头文化 | 3:4 竖图 + lookbook |
| 圣诞/节日 | christmas · halloween | 红绿/橙紫 | 节日/礼品/促销 | 节日氛围图 |
| 公司官网/工业 | **industry · engineering · construction · factory** | 深蓝灰/工业白 | 公司实力/业务/流程/团队/资质 | 工厂/产线实拍 + 数据图 |
| 能源/新能源 | oil_gas · renewable_energy · metallurgy | 深蓝/绿/黑金 | 能源/材料/产能/资质 | 场景大图 + 数据 |
| 科技/自动化 | robotic · automation · manufacturing · build_forge | 科技蓝/黑 | 技术/产线/OEM 能力 | 设备/产线实拍 |
| 建筑/空间 | architecture · abode | 黑白极简/暖白木 | 设计/项目/案例 | 项目实景图 |
| 行业垂直（纺织/农业/实验室） | textile_industry · agriculture_industry · laboratory | 米白/自然绿/蓝白 | 行业解决方案/产品线 | 行业场景图 |

## B2B（new_default_theme_b2b，19 个模版：solar / solar2 / solar3 / industry / engineering / construction / build_forge / laboratory / metallurgy / oil_gas / renewable_energy / factory / robotic / architecture / manufacturing / automation / abode / textile_industry / agriculture_industry）

| 规模诉求 | 推荐模版 | 说明 |
|---------|---------|------|
| 极简 | solar3（7 sections） | 内容少、聚焦产品 |
| 适中（推荐） | solar2（9 sections，含 background-slider） | 平衡，适合大多数 B2B |
| 全面 | solar（12 sections） | 方案/案例/团队全覆盖 |
| 行业/公司型 | industry · engineering · construction · build_forge · factory · manufacturing · automation · robotic · oil_gas · renewable_energy · metallurgy · architecture · abode · textile_industry · agriculture_industry · laboratory | 公司实力/产线/服务/团队/案例展示，适合询盘型 B2B 官网 |

## 通用装修要点（无论行业）

- 配色：三区节奏（顶 badge-*/default / 内容 default+scheme-* 交替 / 底 footer），scheme-* 区分度 >30%
- 文案：品类/客群/风格/卖点/场景/关键词 6 维必填 + 2 选填；英文店用英文
- 图片：产品图方形（collection/product 卡）、横幅大图（slider/hero）、装饰图 4:3；本地图优先，缺口 AI 生成
- 专辑：优先复用已有匹配专辑（商品 ≥10 且有主图），否则创建

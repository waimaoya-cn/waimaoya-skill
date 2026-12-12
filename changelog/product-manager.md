# WaiMaoYa Skill 更新日志：商品与产品（product-manager）

> 商品/专辑/属性相关历史已并入智能建站各版本条目（v6.18/v6.20/v6.31/v6.37 等）。
> 说明：第一层 SKILL.md 不再承载更新日志（v6.39 三层结构，rules #103）；历史条目按模块拆分至此。

暂无独立历史条目；相关演进见 [site-builder](site-builder.md) / [system](system.md) / [theme-builder](theme-builder.md)。


## v4.4 商品文件导入（任意格式 → WaiMaoYa）

- 新增统一入口工作流 docs/products/workflow-product-file-import.md（11 条铁律：二段式、Phase1 只读、默认创建、禁止猜测、分层审查、问题分级、不合格不导入、断点/失败重导、大数据量）
- 新增工具链 scripts/product-file-import/：parse-file / summarize / apply-rules / validate-data / import-file + field-aliases.json + pfi_helper.py
- 能力：表格类统一通道（CSV/TSV/XLS/XLSX/ODS）、JSON/XML、SQL/文本尽力支持；文字指令（固定值/随机/公式/模板/条件/图片模板）；编码探测与乱码修复；大文件流式分批导入 + 断点续传 + 熔断；图片去重缓存
- 接线：products.md / workflows/index.md / api-intent.json / capabilities.json

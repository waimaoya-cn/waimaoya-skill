# 商品 GEO 最终公开知识视图验收

后台保存成功只证明 GEO 记录已落库。AI、搜索引擎和外部工具实际读取的是公开商品 GEO 响应；该响应还会合并商品标题、单一商城专辑、vendor、价格、库存和变体。最终验收必须检查这个合并结果，不能只校验保存接口。

运行：

~~~bash
node scripts/geo/geo-public-view-audit.js
~~~

默认读取 geo-tasks.json、products-array.json 和 geo-public-view-review.json，逐商品请求当前绑定站点的 /capi/geo/product/info?handle=...，输出 geo-public-view-report.json。

验收请求必须附加本次运行唯一的防缓存参数并发送 `cache-control: no-cache`。否则，写入前已访问过的商品 URL 可能继续返回 CDN 旧响应，造成“后台回读成功、公开视图不一致”的假失败。防缓存参数只用于验收，不改变商品公开 URL 或 GEO 内容。

## 验收内容

1. 商品 ID、handle 和所有非空生成字段与已审核保存任务一致。
2. 公开文案不得出现 “backend data conflicts”“entries differ” 等内部数据处理叙述。未解决矛盾保留在本地 review；若影响购买决策，公开文字只写可证的中性边界和需要核对的文件或参数。
3. category 是平台合并的单一商城专辑，category_path 是 GEO 语义分类。二者用途不同，但公开并列时仍可能误导 AI。每个存在公开 category 的商品都必须由 AI 给出语义处置；脚本只用 product_type 与 category_path 末级的词项交集排序高风险项，不得让词项启发式自行判断真伪。
4. vendor 为空只记身份缺口，不得自动把店铺名称写成商品品牌或制造商。仅有明确的商品与企业关系证据时才补基础商品字段。
5. price、availability、variants 属于动态商城数据。它们不为静态 GEO 事实提供证据，验收报告需将其与生成字段分开。
6. sub_title 为空等情况属于公开 API 响应设计，GEO 生成器不能通过填充无意义内容来掩盖。需要改变返回形状时另做服务端 API 变更。

## 分类语义复核文件

AI 阅读商品事实、全部多对多专辑、product_type、category_path 和公开响应后，为每个存在公开 category 的商品创建：

~~~json
[
  {
    "product_id": 1,
    "classification_assessment": "aligned",
    "reason": "The public category and semantic terminal category describe the same product family.",
    "resolution_status": "not_needed"
  }
]
~~~

classification_assessment：

- aligned：同一语义分类。
- merchandising_context：商城专辑只是选购/活动上下文，不是技术分类；允许保留但报告 warning。
- conflict：当前公开类别会把 AI 引向错误商品类型，直接阻断验收。先修正商城主分类选择或公开 API 合并逻辑，重新读取公开响应，再把新结果评为 aligned 或 merchandising_context；不能在旧冲突仍公开时只写 resolved 绕过。

词项重合不等于语义一致，因此不能跳过 review。批次复核优先查看无词项交集、高流量、配件、套装、多用途及多专辑商品。

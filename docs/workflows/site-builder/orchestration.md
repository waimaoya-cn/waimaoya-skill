# 建站编排契约（registry 2.1）

脚本只自动运行登记的读取/本地计算任务。manual任务只输出指引，绝不当shell命令运行。任务串行调度以保护共享中间文件；并发放在采集器内部或隔离的逐页工作者中，不能让两个全量写脚本并发更新同一个对象。

## 1. 构建上下文

由Agent根据已核实的当前会话站点与用户范围生成本次temp中的build-context输入文件；不能含Token。路径使用runtime-context，不写死用户名/盘符。

```json
{
  "version": 1,
  "build_id": "store-build-001",
  "shop_url": "https://merchant.example",
  "shop_type": 20,
  "transaction_mode": "inquiry",
  "language": "en",
  "mode": "full",
  "modules": ["research","catalog","attributes","pages","theme","seo","operations"],
  "exclusions": {},
  "task_args": {},
  "input_files": {}
}
```

上例URL/语言只是格式示例，必须换成本店真实数据。mode为full/incremental/repair/audit；非full须scope_reason与每个未选模块的exclusions原因。full要求研究/目录/页面/主题/SEO/运营评估；attributes按真实商品是否需要独立选择，排除须说明原因，不因改目录就重打属性。audit的modules为空，不安排写入。modules指任务范围，不是商家行业；operations纳入范围也不能自行开插件。

task_args按任务ID保存真正的argv数组（例如deep-collect的采集数量/图片模式）。input_files按任务ID列出workspace相对文件，适合绑定不可变的批准计划或本次问题说明；缺失或修改会失效该任务。不要登记本步骤自己的输出或执行中持续追加的日志。

```bash
node scripts/builder/workflow-runner.js --dry-run
node scripts/builder/workflow-runner.js --init=<本次上下文JSON绝对路径>
node scripts/builder/workflow-runner.js --status
node scripts/builder/workflow-runner.js
```

--init只初始化本地，正常执行及写步骤开始/完成会核实当前绑定站点；不会自动切站。已有相同上下文保持不变，不覆盖旧进度。已有旧版task-state/stage-state必须先回读并归档，逐任务重建证据，禁止复制旧done旗标。

## 2. 当前任务表与阶段细化

| 阶段 | 任务 |
|---|---|
| 0 | scope-context：范围/事实/能力清单 |
| 1 | collect-site-data → analysis → keywords |
| 2 | reference-plan → site-probe → deep-collect → research-raw → research-ia → research-gate |
| 3 | framework → page-plan/page-plan-gate与seo-plan → approval |
| 2b | attribute-plan → attribute-write |
| 4 | data-content → data-gate |
| 5 | theme-prepare → page-render → navigation → theme-finalize → seo-finalize；operations是授权后的独立分支 |
| 6 | build-gates → acceptance |

机器依赖以build-tasks.json为准。未选模块的任务由上下文计算not_applicable并保留原因，不把它们标成“做过”。共同的范围/基线/方案/验收仍执行，但局部任务报告按本次范围缩小，不补一套无关整站方案。现有页在page-plan标reuse并提供实际回读，不创建同用途重复页。

## 3. 人工任务与证据

--status给出就绪任务与当前input_hash。写步骤先--begin取得协作写锁；只读AI分析可以直接提交证据。

```bash
node scripts/builder/workflow-runner.js --begin=attribute-write
node scripts/builder/workflow-runner.js --mark attribute-write done --receipt=<本次回执JSON绝对路径>
```

回执结构（非自动生成用户授权）：

```json
{
  "task": "attribute-write",
  "build_id": "store-build-001",
  "input_hash": "<--status/--begin实际输出>",
  "ok": true,
  "pending": [],
  "summary": "实际完成内容与回读结论",
  "authorization_ref": "实际用户消息/确认记录",
  "files": [{"path":"checkpoints/attribute-write/readback.json","sha256":"<实际文件SHA256>"}],
  "operations": [{
    "resource":"product",
    "id":123,
    "before_sha256":"<完整前值证据哈希>",
    "after_sha256":"<回读证据哈希>",
    "readback_ok":true
  }]
}
```

files必须为本workspace内非空真实文件；每个完成点写不可变checkpoint文件（可用workflow-state.fileEvidence计算哈希）。
approval回执必须有authorization_ref，证据文件须包含批准方案和范围；技术token不作为授权。write任务必须列逐对象操作回读；确实无需更改可operations=[] + noop_reason，并附最新读取证据。theme-prepare将实际theme_id及build_id写target-theme.json，后续不能凭列表“最新主题”猜ID。

经营资料缺口改用 [delivery-resilience](./delivery-resilience.md) 的 completed_with_gaps：可做部分回读完成后允许后续依赖，收尾集中补交，不等于全部done。无法划出安全边界时才使用 --mark <id> waiting_for_data --reason=<缺口>。要继续其他写分支时，可附部分回执：pending明确未完成事项，operations只列已确认完成的子集；验证后释放写锁，但任务仍非done。超时/不确定写入不能填readback_ok释放锁，先回读辨认实际状态。

## 4. 重跑与失效

- 正常再次运行只处理pending自动任务，manual-pending/waiting_for_data/blocked会保留并返回2，失败返回1，全任务完成才返回0。
- `--from=<task>` 要求真实前置已完成，只失效该任务及后代；不将前置改skipped，不越过批准。
- `--invalidate=<task>` 用于事实或方案改变；成功写步骤变为needs-reconciliation，而不是自动重新写入。
- 人工任务只允许done/waiting_for_data/blocked，不允许自填success/skipped。
- 默认只按登记次数重试读取任务；--retries为0..3。超时及权限/店型/需确认错误不自动重试。
- task_args可用`--task-args "keywords=--brief=..." `补充（兼容等号形式），实际argv持久化；不要反复丢参数导致输入失效。
- registry/上下文/依赖/输入/证据哈希不符不能信任旧结果；状态JSON损坏直接报错，不悄悄变空重跑。

workflow.lock使用独占创建防止两个runner覆盖状态；异常退出残留时，先确认相应进程及子进程已停止，再只处理该锁文件。写锁在同一temp基目录跨会话按店铺隔离，不能按“超时过了”强抢；其他机器/其他temp基目录需要人工协调，不承诺分布式锁。

## 5. 验收与收尾

preflight只读阶段路由/就绪状态，不关闭页面缓存；真正装修前仍执行ensure-render-preview与theme-new自身渲染预览就绪检查。--mark=<stage>只查询任务派生状态，不再二次执行整组门禁。

check-build-gates只要求前面适用任务完成，不要求自己所属的阶段6已done，避免循环。按预先确定modules运行真实只读检查；禁止--skip-gates。其scopeReady只是机械范围检查，不等于视觉、业务、GMC或发布许可；最后由acceptance回执结合实际交互证据收口。

预览已完成而用户未要求发布，可以交付并停止，不强迫发布使流程“全绿”。发布后再做正式域名与缓存复验，任何失败只修对应结果，不重建整个站。

不自动清理或打包。`cleanup-build --auto`现为保留证据的兼容命令；新任务经用户明确要求后，`reset-build-context --new-build --reason=<授权出处>`归档整个旧工作区到会话temp，绝不默认删除。详见[data-layering](./data-layering.md)。

可做部分全部结束但有业务资料缺口时runner退出3，报告pendingBusiness；stage.available允许后续路由，stage.done仍false。check-build-gates自动按缺口选择已登记页面的available检查，其余机械/视觉/默认语言/SEO要求不降低。上传加工脚本沿用当前进程的WAI_MAO_YA_ACTIVE_WORKFLOW，不全局修改环境。参见[交付证据](./delivery-review-contract.md)。

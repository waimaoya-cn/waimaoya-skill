# 建站数据与生命周期

所有过程文件均通过runtime-context进入会话temp；安装目录只放通用Skill源码。temp整体不进入发布ZIP，不需要为了打包提前删除研究/QA/回滚证据。

| 数据 | 位置（相对于本次site-builder工作区） | 生命周期 |
|---|---|---|
| 构建身份/范围 | build-context.json | 本轮冻结，跨店/跨范围不继承旧授权 |
| 唯一状态 | task-state.json | 原子保存；包含任务哈希、实际结果、失效历史 |
| 确认方案 | approved-plan.json、approval的checkpoint | 不可变；修订生成新证据，不覆盖旧授权依据 |
| 工作草稿/进度 | plan.md、page-plan.json、pages/<page-key>/ | 可变；不得被误当全局不可变输入 |
| 事实基线 | site-data.json、checkpoints/collect-site-data/ | 工作副本可刷新；保留采集时点的不可变证据，total不是唯一变更判据 |
| 完成证据 | checkpoints/<task-id>/、qa/、build-gates-report.json | 整个任务及复验期间保留；截图/AI审核并非事实本身 |
| 对象前值/版本 | backup/、versions/<version-id>/ | 变更前保存；限定对象/字段，不作为全店任意回滚授权 |
| 页面并发材料 | pages/<page-key>/ 或独立worker temp | 不同页面分离；共享菜单/主题/状态由一个负责人归并 |

续跑不清空。新构建先核实用户确实要新一轮；reset-build-context仅在--new-build --reason显式调用时，把精确site-builder目录移动到会话temp/_site-builder-archives下，可恢复。存在运行锁/未确认写入时拒绝归档；不动根temp里其他任务文件。

cleanup-build --auto不再递归删除任何产物；它核验流程完成并保留证据。磁盘清理另按用户明确选择的已归档任务执行，不把“验收通过”理解成删除研究或原始证据。

缓存可用于减少同站重复抓取，但必须核对站点、用途、输入、时间及授权来源；失效时只更新相关部分。30天可以作为研究参考缓存的策略，不能把配置TTL当所有脚本已实现的保证。业务事实/当前API对象/发布状态不能凭旧缓存通过。

build-version --snapshot保存页面详情（非列表摘要）、完整菜单、专辑、基础配置和可选主题文件到本轮不可变版本目录；失败明确complete=false，不声称可恢复。商品前值仍由逐对象写入保存，不声称全店事务备份。--rollback只生成精确版本的恢复方案，真实恢复需对照当前对象、用户授权及接口全字段规则逐项执行；不再自动恢复共享的“最新”主题快照。

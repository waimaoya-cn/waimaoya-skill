# 主题样例分层存储

主题样例源码使用四层结构：

```text
global base
+ family overlay（B2C / B2B）
+ industry manifest
+ content-addressed objects
```

`docs/theme/sample-store/index.json` 保存 base、family 与 industry 的文件映射；`objects/` 按 SHA-256 去重保存内容。运行时由 `scripts/theme/sample-store.js` 按需物化完整模板到当前会话 temp，因此业务脚本仍读取标准的 `config/`、`sections/`、`templates/` 结构，发布包不需要保存重复副本。

## 查看和物化

```bash
node scripts/theme/sample-store.js --identity=new_default_theme
node scripts/theme/sample-store.js --identity=new_default_theme_b2b --materialize=construction
```

## 新增或维护模板

开发时先导出完整工作副本：

```bash
node scripts/dev/build-theme-sample-store.js --export-source
```

把新模板放入：

```text
docs/theme/samples/<family>/<industry>/
```

确认至少包含 `config/settings_data.json` 和 `templates/home.json`，并更新该 family 的 `sample_data.json`。检查统计后再应用：

```bash
node scripts/dev/build-theme-sample-store.js
node scripts/dev/build-theme-sample-store.js --apply
npm run check
npm test
```

生成器先完整写入 next store，再替换旧对象库；成功后删除导出的重复工作副本。发布检查会阻止仍含 `docs/theme/samples` 工作副本的构建。新增模板数量不受当前 40/19 限制，`sample_data.json` 与对象库统计会由自检自动核对。

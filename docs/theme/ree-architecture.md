# 复刻生成层（Architecture）

> 对应 workflow-ree 的 Step 7-8。生成器**只按 approved 蓝图机械执行**，不做语义决策。

## 生成器

```bash
node scripts/theme/ree-generate.js <theme_id> <blueprint.json> --analysis=<analysis.json> --identity=<id>
```

行为：
- 前置门禁：exec `ree-blueprint-check.js --require-approved`，非 approved 拒绝；**fidelity=custom_required 的区块必须已实现 __new__/custom-content**（校验器拦截）
- 蓝图 `interaction` 字段是交付承诺：生成后必须用 `ree-interaction.js` 断言（header 收起/轮播拖动+自动播放/scroll-reveal/hover/mega menu）
- 按蓝图 `pages.homepage.sections` 实例化 section：settings/blocks 默认值**从 schemas JSON 按类型生成**（零硬编码）
- `content_map`：
  - `auto`：从 analysis JSON 按 `from` 路径取值（如 `components.5.heading`），非空才填
  - `download`：URL 图片**直接走方式二**（`base-image/upload` 传 `img_url`，group_type=diy；扩展名校验、协议相对补 https:；**禁止先下载再 base64 上传**）→ 回填
  - `manual`：未填 from → 跳过并告警（不猜测）
- `config`：非内容参数直写 settings（height/scheme/items_per_row…）
- `__new__` 类型：跳过并提示按 component-development.md 新开发后重新生成

## 通用结构（保持）

```
layout/   templates/   sections/   snippets/   assets/
```

- section 必须支持 schema 配置；禁止硬编码内容
- 新 section 生成后同步生成 `docs/theme/schemas/{identity}/<type>.json`（装修管线识别）

## 生成后（实测必查项）

- 回读验证（save 后 get-file-content）；CDP/截图确认渲染无 Liquid 错误；图片路径用 `image_base_url + path` 校验
- 🚨 **visibility 必须显式 true**：系统渲染逻辑 `unless settings.visibility → !m:hidden`，undefined 视为隐藏。生成器已强制，手改时注意
- 🚨 **新 sections 追加到 order 末尾**：新模版默认 sections 会抢在首页顶部。生成后清理默认 sections 或按蓝图重排 order
- 🚨 **公告栏常内置于 header-group**（annoucement section 在 header-group.json 内），不要在 home.json 重复加独立公告 section（会双公告栏）
- about-counter 数字与单位分离：number 纯数字 + suffix 放单位（`120`+`+`、`3.5`+`M`）；直接写 `120+` 到 number 会丢后缀
- header logo：header-group 主 section 的 `logo_text`；注意 header-group 可能含多个 section，用 key 定位不要 `Object.values()[0]`
- 预览渲染缓存：改 header-group/footer-group 后保存回读，使用凭证＋新 key 绕过本次两个渲染缓存；不自动刷新全店，正式发布另行复验
- 🚨 **生成后验收顺序**：ree-qa.js（结构/性能）→ 逐区块截图 + qwen（视觉 fidelity）→ ree-interaction.js（动效/对比度数值断言）→ 修复循环；区块未达 fidelity 不算完成
- **JS/CSS 注入**：一律 `file-content-save` 创建 `assets/*.js|css` + section 引入（`asset_url | script_tag / stylesheet_tag`）；snippet 预置 hook / scripttag 插件实测不可靠，勿用

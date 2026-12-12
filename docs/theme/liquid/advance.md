# Liquid 进阶（WaiMaoYa 特有开发能力）

> 涉及：开发者模式变量打印、代码在线编辑器、模版 zip 下载/上传、二次开发最佳实践、订单结账页开发。开发前先了解这些能力边界。

## 一、开发者模式-系统变量打印（调试必备）

1. 后台 `设置 → 高级设置`，开启 liquid 模版开发者模式
2. 前台访问页面（Chrome F12 → console），可看到每个卡片打印的变量对象，含三部分：
   - **section**：当前卡片配置 —— `settings`（卡片配置值，`{{ section.settings.xxx }}`）、`blocks`（子卡片）、`block_order`（子卡片排序）
   - **settings**：全局配置（key:value，`{{ settings.xxx }}`）
   - **site_base_data**：系统变量（网站基础 URL、logo、默认模版等），其中 `site_base_data.pageData` 是页面独有数据（商品页=商品、专辑页=专辑+商品列表）
3. 注意：开了 Cloudflare 缓存时先刷新缓存，否则打印的是旧页面

> 不确定变量结构时，用这个方式把真实数据打出来再写代码，比猜快得多。

## 二、模版代码在线编辑器

- 每个模版可进入代码在线编辑器（assets/layout/sections/snippets/config/locales/templates）
- 文件类型分三类：
  - **代码类**：assets（js/css）、layout/theme.liquid、sections/*.liquid、snippets/*.liquid
  - **配置文件**：config/settings_schema.json（全局配置 schema）、locales（翻译）
  - **数据保存文件**：config/settings_data.json、sections/header-group.json、footer-group.json、templates/*.json（**装修数据，一般由装修保存，不要直接改**）
- 编辑保存后文件树出现红点 = 二次开发过；可看历史 log、删除修改内容还原
- **完整模式**（waimaoya 6.0+）：默认隐藏 checkout 订单支付相关文件，完整模式才显示（改动有致命风险）
- 下载 zip：仅已修改文件 / 默认文件（不含 checkout）/ 完整文件（含 checkout）

## 三、模版 zip 下载 & 上传

- 下载：只导出**二次开发过的文件**（未修改的不导出）；未二次开发则无法下载
- 上传（导入）：会**清空该模版之前的二次开发内容**再覆盖——建议新建一个模版再导入
- ⚠️ zip 是**代码文件**，不是装修数据；装修数据不支持 zip 导出
- 跨店铺导入时**模版名称（identity）必须对应**，不可跨模版

## 四、二次开发-最佳实践

1. 技术储备：HTML/JS/CSS；开发过 Shopify 模版基本可无缝上手
2. 开发顺序：先读目标 section 的 `{% schema %}` → 读相关 snippets/assets → 小步修改 → `validate-file.js` 校验 → 保存回读 → 新签名 URL 预览（实际页面 active 与本次 key 一致）
3. 新增 JS/CSS：`file-content-save` 创建 assets 文件 → section 内 `asset_url | script_tag / stylesheet_tag` 引入（见 theme-assets.md）
4. 交互卡片：HTML 自定义标签 `f-*` + data-* 传参（见 custom-elements.md）
5. 装修联动：data-section-id / sectionblock / data-key（见 check-mode.md）
6. 多语言：输出用 `| language`；翻译 key 用 `| t`
7. 样式隔离：`{% style section.id %}` + `card_custom_css`；不全局一刀切

## 五、订单结账页面-二次开发（强烈不建议）

- 结账页逻辑复杂、出错致命，且 waimaoya 经常升级该页面；**没有强烈需求不要动**
- 如需改动须满足：需求必须改 + 公司技术强 + 升级后有下单/支付自测能力
- 结账页模版文件在**公用包**（waimaoya/lib/default_theme_new，入口 layout/checkout.liquid），在线编辑器默认隐藏；重写方式 = 在线编辑器创建同名文件复制内容再改（同 theme-assets.md 的重写机制）
- 结账页 js/css 在 `public/dist/front/static/base`，同样用同名文件重写
- 修改后必须刷新缓存；系统升级后需自己比对合并

## 六、相关文档索引

- 语法：`basics.md`（基础 + 变量体系）/ `tags.md`（标签）/ `filters.md`（95 个过滤器）
- 结构：`../file-tree.md`（模版文件结构）/ `../layout.md` / `../section.md` / `../snippets.md` / `../templates.md` / `../locales.md` / `../config.md`
- 卡片：`../component-development.md`（新增卡片规范）/ `../section-card-guide.md`
- 能力：`custom-elements.md` / `theme-assets.md` / `check-mode.md`

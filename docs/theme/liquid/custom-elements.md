# HTML 自定义标签（Custom Elements）与 JS 交互

> WaiMaoYa 新架构模版（mirox/birox）的卡片交互大量使用 **HTML 自定义标签**（Custom Elements），如 `<f-product-tabs>`、`<f-cascading>`。开发带交互的卡片前必读本节。

## 一、工作原理

1. section 文件里写自定义标签（带 `data-*` 属性传参）：
```html
<f-product-tabs
  id="{{ section.id }}"
  data-id="{{ section.id }}"
  data-section-type="product-tabs"
  data-enable-slider="{{ enable_slider }}"
  data-mobile-disable-slider="{{ section.settings.mobile_disable_slider }}"
>
  ...
</f-product-tabs>
```
2. 顶部引入对应 JS（通过 file-content-save 创建 `assets/product-tabs.js`）：
```liquid
{{ 'product-tabs.js' | asset_url | script_tag: defer: 'defer' }}
```
3. JS 里定义同名自定义元素，用 `this.dataset.xxx` 读取 `data-xxx`：
```js
if (!customElements.get("f-product-tabs")) {
  class MProductTabs extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.dataset.id;          // 对应 data-id
      this.sliderEnabled = this.dataset.enableSlider; // 对应 data-enable-slider
    }
  }
  customElements.define("f-product-tabs", MProductTabs);
}
```

## 二、自定义元素规则（必须遵守）

- **名称必须包含短横线（-）**：`f-product-tabs` ✅；`producttabs` ❌（HTML 解析器区分自定义元素靠短横线）
- **不能多次注册同一标签**：注册前判断 `customElements.get(...)`，否则抛 DOMException
- **不能自闭合**：必须写闭合标签 `</f-product-tabs>`
- 生命周期钩子：`constructor` / `connectedCallback` / `disconnectedCallback` / `attributeChangedCallback(attrName, oldVal, newVal)` / `adoptedCallback`
- 数据传递：`data-*` 属性 → JS 里 `this.dataset.*`（`data-enable-slider` → `this.dataset.enableSlider`，短横线转驼峰）

## 三、新卡片开发套路

1. section 里写 `<f-xxx>` 标签 + `data-*` 传配置（settings/blocks 的值）
2. 用 `file-content-save` 创建 `assets/xxx.js`（dir_name=assets）
3. section 顶部引入：`{{ 'xxx.js' | asset_url | script_tag: defer: 'defer' }}`
4. JS 用 `customElements.define("f-xxx", ...)` + `this.dataset` 读配置
5. 需要读后端数据时，把数据放进 `data-*`（JSON 可用 `| json`）或页面变量

> 读 JS 代码前需要前端基础（HTML/JS/CSS）。参考现有实现：`sections/product-tabs.liquid` + 对应 js。

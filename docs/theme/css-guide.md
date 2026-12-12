# 模版装修 — CSS 自定义指南

> CSS 有四层插入点，选对位置事半功倍。

---

## 四层 CSS 插入点

```
全局 settings_data.json  →  custom_css          ← 全站所有页面生效
    │
    ├─ 页面 .json（home.json 等）
    │     └─ sections:
    │         ├─ custom-code section  →  code   ← 仅该页面生效（如首页）
    │         │
    │         └─ 其他 section
    │               ├─ settings.custom_css       ← 仅该 section 实例生效
    │               └─ settings.custom_class     ← 给 section 加 class 名
```

---

## 1. 全局 CSS — `settings_data.json` 的 `custom_css`

- **生效范围**：全站所有页面
- **位置**：`config/settings_data.json` → `current.custom_css`
- **适用场景**：
  - 全局字体、颜色变量覆盖
  - 全局布局调整（如统一修改按钮圆角）
  - 全局动画效果

```json
{
  "current": {
    "custom_css": "body { font-size: 16px; }\n.f-button { border-radius: 8px; }"
  }
}
```

---

## 2. 页面级 CSS — `custom-code` 装修卡片

- **生效范围**：仅在加入了该卡片的页面生效
- **添加方式**：在模版装修的内容区添加 `custom-code` 类型的 section
- **适用场景**：
  - 首页特有的 hero 区样式
  - 某个页面特有的布局调整
  - 不想污染全局的临时样式

```json
{
  "type": "custom-code",
  "settings": {
    "code": "<style>\n  .home-hero { margin-bottom: 40px; }\n  .home-hero .f-slider { border-radius: 0; }\n</style>",
    "cardID": "custom-code-xxx",
    "visibility": true,
    "custom_css": ""
  }
}
```

> ⚠️ `code` 字段支持 HTML + Liquid + `<style>` 标签。用 `<style>` 包裹 CSS 代码。

---

## 3. Section 级 CSS — `settings.custom_css`

- **生效范围**：仅该 section 实例生效（不通过 class 选择器，直接作用于该 section 内部）
- **每个装修卡片几乎都有这个字段**
- **适用场景**：
  - 调整该 section 内部的间距、颜色
  - 覆盖该 section 的默认样式
  - 不需要 class 选择器的简单覆盖

```json
{
  "type": "slider",
  "settings": {
    "custom_css": ".f-slider__slide { max-height: 600px; }\n.f-slider__content { padding: 40px; }",
    "custom_class": null
  }
}
```

---

## 4. Section 级自定义 class — `settings.custom_class`

- **生效范围**：给该 section 的 HTML 根元素添加一个 class 名
- **每个装修卡片几乎都有这个字段**
- **适用场景**：
  - 同一个卡片在页面中添加了多次，通过 class 区分
  - 配合 `custom_css` 实现精准选择器定位
  - 方便全局 CSS 中按 class 选中特定 section

```json
{
  "type": "icon-box",
  "settings": {
    "custom_class": "home-features-v2",
    "custom_css": ".home-features-v2 .f-icon-box__item { padding: 20px; }"
  }
}
```

> 如果一个页面有 3 个 icon-box，通过 `custom_class` 分别设为 `features-top`、`features-mid`、`features-bottom`，然后在 `custom_css` 中精准控制每个的样式。

---

## 决策树

```
需要加 CSS？
  ├─ 全站都要 → settings_data.json custom_css
  ├─ 仅当前页面 → 添加 custom-code 卡片
  ├─ 仅当前 section → settings.custom_css
  └─ 需要区分同名 section → settings.custom_class + custom_css
```

---

## 常用场景速查

| 场景 | 用哪层 | 示例 |
|------|-------|------|
| 全站按钮统一圆角 | 全局 custom_css | `settings_data.json` |
| 首页背景色不同 | custom-code 卡片 | 加 `<style>` 到 `code` 字段 |
| 某个 slider 的高度调整 | section custom_css | 改 section settings |
| 3 个 icon-box 各不同样式 | custom_class + custom_css | 每个设不同 class 名 |

---

## 常见 CSS 技巧

### 标题短下划线装饰（推荐，通用安全）

在标题正下方画一条短装饰线。不穿过文字，适配所有背景色，无需额外 HTML 结构：

```css
.f-section__heading {
  position: relative;
  text-align: center;
  padding-bottom: 18px;
  margin-bottom: 10px;
}
.f-section__heading::after {
  position: absolute;
  content: "";
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 50px;
  height: 3px;
  border-radius: 3px;
  background: #E8919E;  /* 替换为你的主题色 */
}
```

> **为什么不用贯穿线方案？**
> 贯穿线（`border-top` 全宽 + `span` 覆盖）依赖 `.f-section__heading span` 结构，但 WaiMaoYa 原生模板中 heading 是 `<h2>` 不含 `<span>`。
> 强行加 `span` 样式也不会生效。且 `span` 的 `background` 只能匹配一种背景色，
> 如果页面有多个不同背景色的 section（粉色、白色、图片），就会露出不匹配的色块。
> **短下划线方案只有一个伪元素，通用、安全、无副作用。**
```

> **关键**：`::after` 伪元素和 `span` 必须同时加入，缺一不可。
> 缺少 `span` 样式 → 文字被线穿过；缺少 `::after` → 没有装饰线。
> `span` 的 `background` 要匹配页面对应区域的背景色。
> 来源：sample_data/baby 主题。

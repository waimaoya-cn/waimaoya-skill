# 配色体系（Color Design）

> 装修配色核心参考。18 字段完整模板 + 三区节奏 + checklist。
> 数据源：`samples/*/config/settings_data.json` 与 `color-groups.json`（24 主题统计）、`color-palettes.md`（风格速查）。

## 1. 三区节奏（铁律 C.16）

```
announcement → badge-hot（高饱和强调色）
header       → default（品牌主色）
content      → default 与 scheme-* 交替（区分度 >30%，不可全用 default）
footer       → footer（深色收官，与 default 有反差）
```

scheme-* 数量：≤5 个 content section → 1 个；6-9 个 → 2 个；10+ 个 → 2-3 个。

## 2. 18 字段完整模板（4 类）

### 2.1 亮底主色（default 类）
```json
{
  "background": "#FFF0F5", "background_secondary": "#FDE8F0", "background_gradient": "",
  "text": "#4A2C3D", "subtext": "#8B6F80", "heading_text": "#3A1F2E",
  "button": "#D478B8", "button_label": "#FFFFFF", "outline_button_label": "#D478B8",
  "button_hover": "#C05E9F", "button_text_hover": "#FFFFFF",
  "price_sale": "#C0392B", "price_regular": "#4A2C3D",
  "form_field": "#FFFFFF", "form_field_label": "#4A2C3D",
  "tooltip": "#3A1F2E", "tooltip_label": "#FFFFFF", "border": "#E5C9D8"
}
```

### 2.2 深底变化色（scheme-1 类）
```json
{
  "background": "#2D1A26", "background_secondary": "#3D2433", "background_gradient": "",
  "text": "#F5E0EB", "subtext": "#C9A8B8", "heading_text": "#FFFFFF",
  "button": "#E891B8", "button_label": "#2D1A26", "outline_button_label": "#E891B8",
  "button_hover": "#F0A8C8", "button_text_hover": "#2D1A26",
  "price_sale": "#FF8A80", "price_regular": "#F5E0EB",
  "form_field": "#3D2433", "form_field_label": "#F5E0EB",
  "tooltip": "#FFFFFF", "tooltip_label": "#2D1A26", "border": "#5A3A4C"
}
```

### 2.3 互补浅色（scheme-2 类，HSL 偏移 30-60°）
```json
{
  "background": "#E8F0F8", "background_secondary": "#D9E7F2", "background_gradient": "",
  "text": "#2C3A4A", "subtext": "#6B7F92", "heading_text": "#1F2B38",
  "button": "#4A7FB5", "button_label": "#FFFFFF", "outline_button_label": "#4A7FB5",
  "button_hover": "#3A6898", "button_text_hover": "#FFFFFF",
  "price_sale": "#C0392B", "price_regular": "#2C3A4A",
  "form_field": "#FFFFFF", "form_field_label": "#2C3A4A",
  "tooltip": "#1F2B38", "tooltip_label": "#FFFFFF", "border": "#C5D6E8"
}
```

### 2.4 深色收官（footer / dark 类）
```json
{
  "background": "#3D1F2E", "background_secondary": "#4A2636", "background_gradient": "",
  "text": "#F5E0EB", "subtext": "#C9A8B8", "heading_text": "#FFFFFF",
  "button": "#FFFFFF", "button_label": "#3D1F2E", "outline_button_label": "#FFFFFF",
  "button_hover": "#E8D0DC", "button_text_hover": "#3D1F2E",
  "price_sale": "#FF8A80", "price_regular": "#F5E0EB",
  "form_field": "#4A2636", "form_field_label": "#F5E0EB",
  "tooltip": "#FFFFFF", "tooltip_label": "#3D1F2E", "border": "#6A4056"
}
```

## 3. 配色 key 生成策略

| key | 策略 |
|-----|------|
| `default` | 亮底 + 品牌主色 |
| `scheme-1` | 深底（darken(default.bg, 60%)），暗/亮对比 |
| `scheme-2` | 互补浅色（HSL 偏移 30-60°），色相差异 |
| `footer` | 深色收官（darken(default.bg, 50%) 或饱和色） |
| `badge-hot` | 高饱和品牌色 |
| `dark` | 暗色方案（被引用时调整） |

## 4. 配色 checklist（全部 key 检查）

- [ ] `default` 与 `scheme-*` 有明度/色相差异（不是"换个浅一点的粉色"）
- [ ] `badge-hot` 为高饱和品牌色
- [ ] `footer` 与 `default` 有区分度（不能 footer #f7f0f5 / default #fff0f5）
- [ ] `dark`（如有）与 `default` 暗/亮对比
- [ ] header 用 `default`，与内容区首 section 过渡自然
- [ ] footer 用 `footer`，视觉收尾
- [ ] `background_gradient` 非空时覆盖 `background`，不需要则 `""`
- [ ] 保存后回读验证被引用 key 的色值已更新

## 5. 常见错误

- ❌ default 与 scheme-* background 几乎一样（#fff0f5 vs #fce4ec）
- ❌ footer 没调，仍是原模板灰色
- ❌ 所有 section 全用 default → 页面单调
- ❌ badge-hot 用柔和色 → 公告栏淹没
- ❌ 只改 background 不联动 `background_secondary`/`background_gradient`/文字色

> 风格速查（24 主题的行业/色调）：`color-palettes.md`；主题数据统计：`color-groups.json`。

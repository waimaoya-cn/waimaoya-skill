# 全局配置 (config)

全局配置用于定义店铺级通用设置：字体、Logo、配色方案等。所有页面和卡片都可以通过 `settings.xxx` 读取。

## 两个文件

| 文件 | 作用 |
|------|------|
| `config/settings_schema.json` | 定义配置结构（渲染模版装修 UI） |
| `config/settings_data.json` | 保存配置的当前值 |

## settings_schema.json 结构

顶层是对象数组，每项是一个**配置组**：
```json
[
  {
    "name": { "text": "通用设置", "lang_params": { "en": "General" } },
    "settings": [
      { "type": "checkbox", "id": "use_favicon", "label": {...}, "default": true },
      ...
    ]
  }
]
```

每个配置项通用字段：
- `type` — 配置项类型（决定 UI 渲染）
- `id` — 唯一标识，也是 settings_data.json 中值的 key
- `label` — 配置项名称
- `default` — 默认值
- `info` — 备注说明（可选）

## 读取配置值

在模版中通过 `settings.xxx` 读取：
```liquid
{{ settings.use_favicon }}         → true/false
{{ settings.type_base_size }}      → 16
{{ settings.type_header_font.family }} → "Roboto,sans-serif"
```

## 全局配置的 visible 属性

若需隐藏某配置组（在特定条件下）：
```json
{ "name": "...", "settings": [...], "visible": false }
```

## 在模版装修中使用

1. 进入模版装修 → 左下角"全局配置"
2. 编辑配置项 → 点击"发布"
3. 配置值保存到 `settings_data.json`

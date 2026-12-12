# docs/waimaoya/plugins/ 插件分篇目录

本目录用于存放**可选**的插件介绍/使用分篇（手工维护），与自动生成的 [plugins.json](../plugins.json) / [plugins.md](../plugins.md) 分离。

## 约定

- 每个插件一篇：docs/waimaoya/plugins/<identity>.md（identity 见 plugins.json 的 key，如 google、aiproduct、new_default_theme_b2b）。
- 文件由人工编写，scripts/proxy/gen-waimaoya-docs.js 重跑时**不会覆盖**本目录任何文件。
- 当前尚未创建任何分篇；需要时按需新增，并在 ../waimaoya.md 或插件总表登记。

## 分篇模板

```markdown
# <插件名>（<identity>）

> 插件类型：type <n>（<类型名>）｜ 页面：<页面数>

## 功能简介

## 使用说明

## 相关页面

| path | 页面名称 |
|------|------|

```

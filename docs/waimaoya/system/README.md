# docs/waimaoya/system/ 系统模块分篇目录

本目录存放**可选**的系统模块介绍/使用分篇（手工维护），与自动生成的 system.json / system.md 分离。

## 约定

- 每个模块一篇：docs/waimaoya/system/<identity>.md（identity 见 system.json 的 key，如 products、order、setting）。
- 文件由人工编写，gen-waimaoya-docs.js 重跑时不会覆盖本目录任何文件。
- 当前尚未创建任何分篇；需要时按需新增。

## 分篇模板

```markdown
# <模块名>（<identity>）

## 功能简介

## 二级菜单

| path | 菜单名称 |
|------|------|

```

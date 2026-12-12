# 前置检查提示模板

## 店铺未配置

```
🛑 前置检查未通过 — 店铺未配置

这个 skill 需要连接到您的 WaiMaoYa 店铺才能工作。请提供：

1️⃣ 店铺 URL — 如 https://your-store.example/manager
2️⃣ Skill API Token — 在 WaiMaoYa 商家端后台 → AI 获取

提交后我会自动配置：`node scripts/base/save-config.js "<URL>" "<Token>"`
```

## AI 生图未配置（可选提示，不阻断执行）

```
💡 提示 — AI 生图未配置（可选，不强制提交）

AI 生图模型为可选配置，不提交也不影响模版装修执行：
- 配置后：装修时可用 AI 生图生成图片（默认 yunwu-gpt-image-2，Key 获取：https://yunwu.ai）
- 未配置：可提供本地图片文件夹；两者都没有则模版装修跳过图片生成，其余流程照常完成
- 如需配置：node scripts/image-gen/config.js setkey "<API Key>"
```

## 两项均未配置

合并发送以上两个模板。

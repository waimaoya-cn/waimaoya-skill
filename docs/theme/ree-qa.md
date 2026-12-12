# 复刻 QA（四层验证）

> 对应 workflow-ree 的 Step 9。商业站验收标准：**不只像，还要好用、能动**——结构、性能、视觉、交互动效四层全过。

## 工具

```bash
node scripts/theme/ree-qa.js <theme_id> --source-url=<目标站> --shots=<截图目录> [--lighthouse]   # 结构 + 性能 + 截图
node scripts/theme/ree-interaction.js <theme_id> [--source-url=<目标站>]                            # 交互动效 + 对比度数值断言（CDP）
```

> 两个脚本都自动调用当前店铺的预览凭证 API。结构抓取、每张三端截图及交互导航各自生成新签名 URL，并核对同次页面的 `active` 与本次随机 key；旧缓存、加载失败、标记缺失均不能通过。凭证仅在同一进程内复用，剩余不足 10 分钟时按下一次使用续领。`--source-url` 只用于源站对照，不决定当前店铺域名，也不会收到店铺凭证；交互脚本保留该参数兼容但只测试当前店铺。
>
> CF 忽略 query 或代理丢失参数时必须停止，不能声称随机地址一定绕过 CDN。完整流程见 [渲染预览与缓存检查](page-cache-gate.md)。报告不保存凭证；生成器输出只用于当次浏览器导航。这些脚本是辅助证据，最终仍须完成真实交互 Chrome 验收。

## 层 1：结构层（DOM 检查）

输出复刻页与源站对照：section 数 / h1-h3 层级 / 链接数 / 图片数 / 文本量。

必查项：
- **h1 唯一**（复刻页必须有且仅一个 h1，通常放 hero 主标题；缺失时在 hero 用 h1 或加隐藏 h1）
- section 数与蓝图一致（允许 ±5 以内，大站可能精简）
- 图片无 404（抽查：`check-product-images.js` 可复用）
- 无横向溢出（CDP 数值断言：`document.body.scrollWidth === window.innerWidth`，不靠截图猜）

## 层 2：性能层（Lighthouse）

`--lighthouse` 只调用已安装的本地 Lighthouse，不自动下载依赖。它测试 API 返回的**正式已发布前台地址**，报告标记 `formal_public_url`，用于顾客页面的性能和 SEO；签名预览的 no-store/noindex 不适合作为正式性能基线。该项结果不证明草稿装修已通过，装修 DOM、截图和交互仍须走上述签名预览。

阈值（可配置）：Performance ≥60 / SEO ≥90 / Accessibility ≥90 / Best Practices ≥90。

常见修复：图片尺寸（recommended_image_size）、懒加载、CLS（aspect-ratio 容器）、alt 文本、对比度。

## 层 3：视觉层（逐区块截图 + 宿主原生视觉对比）

🚨 **不要固定 y=0/1400/3000/4600/6200 截 5 张**——页面总高会变，中后部区块（场景区/Awards/Blog/Footer）会漏掉或错位。

正确流程：
1. CDP 量页面总高 + 各 section 的 getBoundingClientRect（top/bottom）
2. **按蓝图逐区块截图**（每区块一张，PC/平板/手机各一轮；长区块按 1600×1400 分区）
3. **逐区块对照蓝图的 visual_spec.acceptance 清单**：每项验收点必须可确认（布局/装饰/图片/文字/动效），Codex/宿主原生视觉对比结果与 acceptance 逐项打勾，未达项进修复循环
4. 同一区块：原站截图 + 复刻截图同尺寸裁剪后交给 Codex/宿主原生视觉对比，提示词模板：

```
这是目标站与 waimaoya 复刻版的同一区块截图。请逐项对比：
1) 布局结构（列数/对齐/网格）；2) 卡片装饰（徽章/渐变/箭头/按钮形态）；
3) 配色一致性；4) 间距/圆角节奏；5) 图片内容与比例（每张卡片的图是否对得上）；
6) 有无错位/溢出/空白/文字截断。逐条列出差异与位置，给出修复建议。
```

修复流程：按原生视觉反馈改蓝图/配置 → 生成新签名地址 → 重新截图 → 复查（≤5 轮）。**每区块独立验收，不能"整体差不多就过"。**

## 层 4：交互动效层 + 对比度数值断言（CDP，必做）

静态截图无法验证动效。**蓝图中声明的 interaction 逐项用 CDP 断言**（`ree-interaction.js`），不接受"原站动效是系统限制"的放弃：

| 动效 | 断言方法 |
|---|---|
| header 滚动收起/展开 | 依据官方机制（header.js handleSticky）：向下滚动后 header 出现 `scroll-down` class / 高度 transform 变化；向上滚动恢复（`scroll-up`） |
| 轮播可拖动 | `.swiper-initialized` 存在 + touch/pointer 事件绑定；自动轮播：等 6-8s 两次断言 slide 切换 |
| scroll-reveal | 滚动前后元素 animation/opacity/transform 变化（`f-scroll-trigger` 等类） |
| hover 效果 | CDP 触发 mouseover，比较前后 computed style |
| mega menu / tab 切换 | 触发后子面板可见性变化 |

对比度数值断言（WCAG ≥4.5:1）：CDP 遍历页面文字节点，取 foreground/background computed style，用公式计算对比度；浅底必须深字、深底必须白字、图片上文字必须有 scrim/描边。**原生视觉的"看不清/看得清"只做参考，不作为数值通过依据。**

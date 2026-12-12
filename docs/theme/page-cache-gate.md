# 渲染预览与缓存检查

适用：新架构模版装修、二次开发、智能建站阶段 5，以及自定义页面/商品描述更改后的前台检查。SaaS 免费、付费和私有部署通用。
范围明确为 mirox、birox 等新架构模版的整页 HTML 与 sections 局部渲染缓存；Vue 模版不适用，保留原有流程，不要求领取此凭证来绕过这两个缓存。
这里的两个开关分别是 `Full page cache switch`（整页 HTML）和 `Sections Local Cache Switch`（header/footer 等共享模版区块）。凭证仅让当前请求重新渲染模版，不关闭全店缓存，不绕过商品、自定义页面、搜索、优惠券、评论等业务数据缓存；业务内容的保存及自动刷新仍沿用原逻辑。为得到最新布局，预览会读取最新的模版选择与已发布装修配置，这些属于模版渲染输入。
本流程服务于 Codex 验收效果，不改变顾客访问流程。Codex 每访问一个待验收 URL，都必须先用生成器生成该页的地址，再访问和核对状态；不需要让顾客链接自动携带凭证。
分页链接不会携带临时凭证。需要检查下一页时，重新生成该页的预览 URL。HTML 辅助抓取设有总时限和大小上限，中断、超量及超时均失败，不能替代真实浏览器验收。

## 操作顺序
1. 从第二层 `docs/shop-info.md` 进入第三层 `docs/shop-info/render_preview_token.md`，或查询 `api-doc.js --api=shop-info/render_preview_token`。
2. 已绑定店铺后运行 `node scripts/theme/ensure-render-preview.js`，验证服务端可签发凭证。不修改商城设置。
3. 每次浏览、截图、再次检查都运行公共生成器：
   `node scripts/theme/preview-url.js --path=/ --theme-id=<真实ID>`。
   查看正式模版时省略 `--theme-id`，不要添加 draft/oseid。
4. 将返回的 preview_url 直接用于真实浏览器。不要放进网站内容、长期文档、截图报告或公开消息。不要向另一个域名转发。
5. 校验真实浏览器最终页面的 `meta[name="__RENDER_PREVIEW_STATUS_META__"]` 为 `active`，且 `meta[name="__RENDER_PREVIEW_KEY_META__"]` 等于本次 URL 的 key。可同时检查同名用途的 __RENDER_PREVIEW_STATUS_HEADER__ / __RENDER_PREVIEW_KEY_HEADER__ 响应头。这不能被另外一次 fetch 的成功替代。
6. `expired`：通过 API 重新领取，生成新 key 后重试一次；仍失败停止。`access_required`：免费店铺先在当前浏览器按页面说明完成体验访问，再生成新地址。不可伪造 Cookie。其他错误/标记缺失/nonce不一致不得记为验收通过。
7. 完成发布后按授权刷新相关缓存，另外验证不带凭证的正式 URL。预览成功不代表正式页面已经更新。

## 凭证与效率
凭证有效 4 小时；同一脚本进程内复用，领取后 3 小时 50 分钟在下一次使用时刷新。脚本重新启动会重新领取，不把凭证写入共享磁盘。并发领取合并，绑定改变不复用旧凭证。没有后台计时器。
只有当前绑定的 skill-access-token 能领取；不把管理 Token 放进前台 URL。服务器是有效性的最终判断者。
续期同时检查经过时间和系统时间，电脑休眠或时间回拨后重新领取。浏览器必须完成加载且状态与随机 key 均正确；加载超时、模版不存在（invalid_theme）均停止验收。
`previewUrl(...)` 现在是异步函数，调用方必须 await；现有 CDP QA 使用 `navigatePreview` 检查浏览器实际页面并处理一次过期重试。浏览器导航离开预览地址后，下一页面需重新生成地址，不改写全站链接。
API 未部署、未初始化密钥、店铺受限或旧架构模版不支持时，明确报告阻塞，不自动关闭店铺缓存。
统一生成器拒绝旧的 oseid 和 section_preview_key 参数，避免临时装修或局部片段被当作完整页面验收。浏览器导航时执行上下文短暂消失会在有限等待内重新检查；连接等其他错误仍立即停止。

## Cloudflare 与静态资源
本方案不修改 CF 规则。随机 key 每次均为新的 128 位随机值；依赖实际 CDN 缓存键保留 query。直接刷新/重复访问旧 URL 不算新预览；必须重新生成地址。
随机 key 避开已有 CF 缓存，但 CF 可能仍缓存这次响应；不能宣称“预览永不被 CDN 缓存”。若 key 校验失败，先排查 CDN/代理忽略 query、重定向，不无限重试，也不自动修改 CDN。
4 小时有效期只在请求到达源站时校验。强制缓存中的旧预览响应不一定随凭证到期或密钥轮换立即消失，因此不能把旧 URL 的 `active` 当作仍可实时渲染的证据；每次浏览和再次验收均生成新 URL。若用户要求旧链接到期后必须立即拒绝访问，需要另行配置 CDN 对预览参数绕过缓存，未获授权不自动调整。
SaaS 和私有部署均要求前台 HTTPS 才能领取凭证；HTTP 店铺原有商城访问不受影响，但领取会明确失败，不自动关闭缓存兜底。
页面参数不会更新 CSS、JS、图片 URL；这些资源要通过版本号/内容哈希或针对性刷新更新。独立 Ajax/API 缓存不属于页面渲染凭证范围。

| 实际场景 | 验收方式 |
|---|---|
| 没有 CDN，或 CDN 不缓存 HTML | 新凭证地址到源站，仍核对 active 与本次 key；两种部署模式使用相同流程。 |
| CF 缓存 HTML，缓存键保留 query | 每次生成新 key，避免复用旧缓存项；源站重新渲染这两个模版缓存。 |
| CF 忽略 query、Worker 自定义缓存键剔除 key | 可能收到旧响应，标记缺失或 key 不一致必须停止；不能靠无限换 key 宣称已解决。 |
| 跳转到另一个域名、语言域名，或重定向丢失参数 | 停止该次验收，不把凭证转发到其他域名；使用当前店铺 API 返回的 public_url 生成目标路径。 |
| 浏览器返回、刷新旧地址，或复用截图地址 | 不算新的实时验收；重新生成地址后再检查。URL 的 #fragment 不会发到服务器，不能代替随机 query。 |
| 页面已更新但静态资源或 Ajax 仍旧 | 分别检查资源版本与原业务缓存刷新；不能把它归因于这两个模版缓存，也不能自动清空全站缓存。 |

## 替代旧流程
不再要求关闭 page_full_cache、page_sections_cache，不再自动执行 cache-set，也没有“装修完成不得恢复缓存”的规则。
`ensure-page-cache-off.js` 仅保留旧脚本入口兼容，实际只领取预览凭证，绝不修改开关。缓存配置 API 仍供用户明确要求管理缓存时使用。

## 自动化入口与证据

- `qa-rendered-visual.js`、`check-rendered-layout.js`、`ree-qa.js`、`ree-interaction.js` 均使用统一凭证流程。每页、每视口重新导航各生成一个新 key；后台与前台分域名时，目标取当前店铺 API 的 `public_url`。
- `ree-qa.js` 的 DOM、当前 URL 和截图来自同一 CDP 页面；截图结束后再次核对页面未跳转、标记有效。浏览器退出、超时、输出截断或截图缺失均不算成功。`--source-url` 仅是源站对照，绝不接收当前店铺凭证。
- `ree-generate.js`、`theme-new.js` 完成后提示运行生成器，不再输出自行拼接的旧地址。人工 Chrome 验收需要执行提示命令后，使用当次返回地址；这里的“自动化”不代表顾客点击链接时会自动携带凭证。
- 自定义页面和商品描述提交先用当前店铺 init 确认默认模版；明确为 `default_theme`/`platform_theme` 旧 Vue 时，不要求 Liquid 凭证。未知模版不能按名字猜测并静默跳过。创建新架构主题时始终准备签名预览，不受当前默认主题是否为 Vue 影响。
- 复刻 DOM/截图、交互动效和数值检查只提供辅助证据，仍须执行真实交互 Chrome 的视觉验收。临时凭证不进入截图报告、对比度证据或长期日志。
- `ree-qa.js --lighthouse` 衡量无凭证的正式已发布页面，报告标注 `formal_public_url`；源站采集、图片、robots/llms/sitemap 等公开资源检查也保持普通 URL。这些测试不替代装修签名预览。

后台装修编辑器的 iframe（含 `oseid` 或 `section_preview_key`）用于字段联动及包装器检查；它与完整商城渲染预览是两项独立验证。不要向 iframe 地址追加此凭证，也不要把 iframe 通过当作完整页面效果通过。

带查询参数的目标路径需整体引用，例如：

```bash
node scripts/theme/preview-url.js --path="/search?q=test&page=2" --theme-id=<真实ID>
```

保留原有查询参数，生成器自动补上凭证和新 key。正式模版省略 `--theme-id`；正式顾客 URL 和对用户交付的公开链接始终不附加临时凭证。

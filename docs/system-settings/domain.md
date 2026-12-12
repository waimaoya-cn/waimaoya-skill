# 域名配置 (Domain)

域名配置需在商家端后台操作，Skill 不直接调用 API。

## 操作方式

当用户要求更改域名时，引导其打开商家端后台的域名配置页面：

**链接格式**: `{配置URL}/setting/domain`

> 配置 URL 即 `save-config` 时存储的完整 URL（如 `https://your-domain.com/apimanager666`），不是写死的地址。

## 用法

```bash
# 先查当前配置 URL
node scripts/base/check-config.js

# 然后提示用户打开: <返回的URL>/setting/domain
```

## 典型场景

| 场景 | 操作 |
|------|------|
| 更换主域名 | 让用户进入商家端后台 → 设置 → 域名，自行修改 |
| 添加备用域名 | 同上 |

> ⚠️ 域名配置涉及 DNS、SSL 等基础设施，必须由用户在商家端后台操作。Skill 不提供域名修改 API。
>
> WaiMaoYa 通过 Cloudflare 实现域名变更。使用前请确保：
> 1. 服务端后台已按 Cloudflare 集成文档完成配置
> 2. 域名已在 Cloudflare 中正确解析

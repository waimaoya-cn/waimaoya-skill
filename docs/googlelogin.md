# google登录 (Googlelogin)

> 子文档目录：`docs/googlelogin/`。
> 插件：Addons googlelogin — Google 登录**：允许顾客使用 Google 账号在前台商城直接登录/注册，无需单独填写注册信息。商家需先在 Google Cloud Console 创建 OAuth 2.0 客户端，获得 Client ID 与 Client Se…


## 插件介绍

**Google 登录**：允许顾客使用 Google 账号在前台商城直接登录/注册，无需单独填写注册信息。商家需先在 Google Cloud Console 创建 OAuth 2.0 客户端，获得 Client ID 与 Client Secret，然后在插件中配置并开启。

## 核心逻辑

1. 在 Google Cloud Console 创建 OAuth 2.0 客户端（Web 应用），获取 **Client ID** 与 **Client Secret**。
2. 在插件配置中填写 Client ID、Client Secret，并将状态开启。
3. 前台商城登录/注册页显示 Google 登录按钮；顾客点击后跳转 Google 授权页面，授权成功回跳后，系统使用顾客的 Google 邮箱自动注册并登录。
4. 插件状态关闭时，前台不显示 Google 登录按钮。

## API 全景图

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [google登录-获取配置](./googlelogin/get.md) | GET `addons-googlelogin/get` | 获取插件配置（状态、Client ID、脱敏后的 Client Secret） |
| [google登录-保存配置](./googlelogin/set.md) | POST `addons-googlelogin/set` | 保存插件配置 |

## 使用流程

1. 调用 [获取配置](./googlelogin/get.md) 查看当前配置（Client Secret 为脱敏值，非完整密钥）。
2. 修改需要变更的字段，调用 [保存配置](./googlelogin/set.md) 提交。
3. 保存 `client_secret` 时：如果直接回传获取接口返回的脱敏值（含 `*`），系统会**保留原密钥**；如果填写新值（不含 `*`），则覆盖原密钥。

## 字段速查总表

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | int | 是 | 开启状态：1开启，2关闭 |
| client_id | string | 是 | Google OAuth Client ID |
| client_secret | string | 是 | Google OAuth Client Secret。回传脱敏值保留原密钥，填写新值则覆盖 |

## 注意事项

1. 保存配置为**全量覆盖**：建议先调用 [获取配置](./googlelogin/get.md) 获取当前值，修改后再提交，避免遗漏字段。
2. 获取接口返回的 `client_secret` 为**脱敏值**：保留前 10 位与后 10 位，中间以 `*` 代替；密钥长度不超过 20 位时，全部以 `*` 代替。
3. 保存接口对 `client_secret` 有特殊处理：提交值包含 `*` 且与当前脱敏值匹配时，保留原密钥；提交新值（不含 `*`）时才会覆盖原密钥。
4. 使用本插件 API 需要店铺已启用 googlelogin 插件（未启用时接口返回 10000014 插件无权限）。


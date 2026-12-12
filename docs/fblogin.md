# facebook登录 (Fblogin)

> 子文档目录：`docs/fblogin/`。
> 插件：Addons fblogin — Facebook 登录**：前台商城用户中心，用户可以通过 Facebook 账号直接登录，无需注册，提升登录转化率。


## 插件介绍

**Facebook 登录**：前台商城用户中心，用户可以通过 Facebook 账号直接登录，无需注册，提升登录转化率。

## 核心逻辑

### 1. 登录方式

- 在 Facebook 开发者平台创建应用，获取 **App ID**。
- 在插件中填写 App ID 并开启插件。
- 前台商城用户中心显示"Facebook 登录"入口，用户点击后通过 Facebook 授权直接登录账号。

### 2. 使用流程

1. 前往 Facebook 开发者平台创建应用，获取 App ID。
2. 进入 Facebook 登录插件，开启插件并填写 App ID → [保存配置](./fblogin/set.md)。
3. 如需确认当前配置，调用 [获取配置](./fblogin/get.md) 查看。

## API 全景图

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [facebook登录-获取配置](./fblogin/get.md) | GET `addons-fblogin/get` | 获取插件配置（开启状态、App ID） |
| [facebook登录-保存配置](./fblogin/set.md) | POST `addons-fblogin/set` | 保存插件配置 |

## 注意事项

1. `app_id` 为 Facebook 应用的 App ID，需在 Facebook 开发者平台创建应用后获取。
2. 保存配置接口保存时**未提交的字段保持原值**（空请求体也返回成功，但不修改任何配置）；建议先通过 [获取配置](./fblogin/get.md) 查询当前内容，修改后再提交。
3. `status` 为插件开关：1 开启、2 关闭；`app_id` 为 Facebook 应用 App ID，两者均为插件运行必需的配置，保存时建议始终显式提交。


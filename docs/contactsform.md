# contacts自定义表单 (Contactsform)

> 子文档目录：`docs/contactsform/`。
> 插件：Addons contactsform — waimaoya 系统默认的 contacts 页面只有 4 个属性：**name、email、phone、message**。当用户想要增加更多内容（如 radio 单选、下拉条、checkbox 多选勾选框等）时，可以通过本插件进行扩展支持…


## 插件介绍

waimaoya 系统默认的 contacts 页面只有 4 个属性：**name、email、phone、message**。当用户想要增加更多内容（如 radio 单选、下拉条、checkbox 多选勾选框等）时，可以通过本插件进行扩展支持。

## 核心逻辑

### 1. 支持的类型

本插件功能支持的类型（`attr_type`）：

| attr_type | 类型 | 说明 |
|------|------|------|
| 1 | Email 输入框 | 邮箱输入 |
| 2 | 文本输入框 | 单行文本输入 |
| 3 | 下拉条 | 下拉选项（需配置 items 选项） |
| 4 | 多行文本 | 多行文本输入 |
| 5 | 单选项 | 单选（需配置 items 选项） |
| 6 | 多选项 | 多选勾选框（需配置 items 选项） |
| 7 | 文件上传 | 文件上传输入 |
| 0 | 系统内置类型 | 系统 4 种类型（Name/Phone/Email/Message）使用，无 items 选项 |

### 2. 系统 4 种类型（不可删除、不可关闭）

对于系统本身支持的 4 种类型（`system_type` 1~4）：**Name、Phone、Email、Message**

- **不可以删除**，**不可以状态关闭**
- 只可以更改**文字内容**（name/label），以及**是否必填**（is_required）

### 3. 操作逻辑

1. 打开插件状态（开启/关闭）。
2. 新建方案（添加自定义表单属性）。
3. 编辑方案（配置标题、提示文字、选项、必填、位置等）。
4. 前台显示效果。
5. 商家端后台查看顾客提交的 contacts 信息：点击详情可查看用户提交的信息，以及用户浏览器客户端收集的信息（浏览器信息、IP、国家、省、城市等；**国家、省、城市等信息必须套了 Cloudflare 才可以收集**）。
6. 发送给商家的邮件，附带 contacts 自定义表单属性值。

## API 全景图

| 接口 | 请求方式 | 说明 |
|------|------|------|
| [contacts自定义表单-获取配置](./contactsform/get.md) | GET `addons-contactsform/get` | 获取插件开关状态 |
| [contacts自定义表单-保存配置](./contactsform/set.md) | POST `addons-contactsform/set` | 保存插件开关状态 |
| [contacts自定义表单-列表](./contactsform/list.md) | GET `addons-contactsform/list` | 表单属性列表（含系统 4 类型 + 自定义类型） |
| [contacts自定义表单-详细](./contactsform/info.md) | GET `addons-contactsform/info` | 表单属性详细（按 id） |
| [contacts自定义表单-保存](./contactsform/save.md) | POST `addons-contactsform/save` | 新建/编辑表单属性 |
| [contacts自定义表单-删除](./contactsform/delete.md) | POST `addons-contactsform/delete` | 删除表单属性（按 ids 批量） |
| [contacts自定义表单-更改位置](./contactsform/change-position.md) | POST `addons-contactsform/change-position` | 调整表单属性显示顺序 |

## 使用流程

1. 调用 [获取配置](./contactsform/get.md) 查看插件状态；调用 [保存配置](./contactsform/set.md) 开启插件。
2. 调用 [列表](./contactsform/list.md) 查看现有表单属性（系统 4 类型 + 自定义类型）。
3. 新建自定义属性调用 [保存](./contactsform/save.md)（`system_type` 传 5）；编辑已有属性先 [详细](./contactsform/info.md) 再修改提交。
4. 调用 [更改位置](./contactsform/change-position.md) 调整前台显示顺序。
5. 删除自定义属性调用 [删除](./contactsform/delete.md)（系统 4 类型不可删除）。

## 注意事项

1. **系统 4 种类型**（system_type 1~4：Name/Phone/Email/Message）：不支持删除，不支持关闭状态，只可以更改文字内容以及是否必填。
2. 自定义类型的 `system_type` 值为 **5**。
3. 不同 `attr_type` 的 `items` 选项配置不同：1/2/4/7 类型 items 为空数组，3/5/6 类型 items 为选项数组（详见 [保存](./contactsform/save.md) 文档）。
4. 顾客提交信息中的国家、省、城市等客户端信息，**必须套了 Cloudflare 才可以收集**。
5. `system_type` 与 `attr_type` 的关系：自定义属性 `system_type` 恒为 5，通过 `attr_type` 决定输入控件类型；系统 4 类型 `system_type` 为 1~4、`attr_type` 为 0。


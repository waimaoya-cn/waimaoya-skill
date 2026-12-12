# contacts自定义表单-列表

> 路径：`GET /api/skill/addons-contactsform/list`
> 获取 contacts 自定义表单的属性列表（包含系统 4 种类型 + 自定义类型），按 position 排序。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 54,
        "shop_id": 15,
        "system_type": 5,
        "status": 1,
        "is_required": 1,
        "position": 1,
        "title": "颜色下拉条",
        "name": { "name": "color", "lang_params": [] },
        "label": { "name": "文本输入框 提示文字", "lang_params": [] },
        "attr_type": 3,
        "items": [
          { "name": { "name": "red", "lang_params": [] }, "value": { "name": "red", "lang_params": [] } },
          { "name": { "name": "blue", "lang_params": [] }, "value": { "name": "blue", "lang_params": [] } }
        ],
        "created_at": "2025-07-10 16:58:17",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 56,
        "shop_id": 15,
        "system_type": 5,
        "status": 2,
        "is_required": 2,
        "position": 2,
        "title": "多行文本",
        "name": { "name": "多行文本", "lang_params": [] },
        "label": { "name": "多行文本-提示文字", "lang_params": [] },
        "attr_type": 4,
        "items": [],
        "created_at": "2025-07-10 16:59:09",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 55,
        "shop_id": 15,
        "system_type": 5,
        "status": 1,
        "is_required": 1,
        "position": 3,
        "title": "下拉选项",
        "name": { "name": "下拉选项", "lang_params": { "de": "11", "cn": "22" } },
        "label": { "name": "下拉选项 提示文字", "lang_params": { "de": "22", "cn": "33" } },
        "attr_type": 3,
        "items": [
          { "name": { "name": "子项1", "lang_params": { "de": "11", "cn": "11" } }, "value": { "name": "11", "lang_params": { "de": "1111", "cn": "1111" } } },
          { "name": { "name": "子项2", "lang_params": { "de": "22", "cn": "22" } }, "value": { "name": "22", "lang_params": { "de": "222", "cn": "2222" } } }
        ],
        "created_at": "2025-07-10 16:58:51",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 57,
        "shop_id": 15,
        "system_type": 5,
        "status": 2,
        "is_required": 1,
        "position": 4,
        "title": "单选项",
        "name": { "name": "单选项-标题", "lang_params": [] },
        "label": { "name": "单选项-提示文字", "lang_params": [] },
        "attr_type": 5,
        "items": [
          { "name": { "name": "子项1", "lang_params": [] }, "value": { "name": "11", "lang_params": [] } },
          { "name": { "name": "子项2", "lang_params": [] }, "value": { "name": "22", "lang_params": [] } }
        ],
        "created_at": "2025-07-10 16:59:41",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 58,
        "shop_id": 15,
        "system_type": 5,
        "status": 2,
        "is_required": 1,
        "position": 5,
        "title": "多选项",
        "name": { "name": "多选项", "lang_params": [] },
        "label": { "name": "多选项-提示文字", "lang_params": [] },
        "attr_type": 6,
        "items": [
          { "name": { "name": "子项1", "lang_params": [] }, "value": { "name": "11", "lang_params": [] } },
          { "name": { "name": "子项2", "lang_params": [] }, "value": { "name": "22", "lang_params": [] } },
          { "name": { "name": "子项3", "lang_params": [] }, "value": { "name": "33", "lang_params": [] } }
        ],
        "created_at": "2025-07-10 17:00:18",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 33,
        "shop_id": 15,
        "system_type": 2,
        "status": 1,
        "is_required": 1,
        "position": 6,
        "title": "Email",
        "name": { "name": "Email", "lang_params": [] },
        "label": { "name": "Email", "lang_params": [] },
        "attr_type": 0,
        "items": [],
        "created_at": "2025-03-14 09:00:21",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 32,
        "shop_id": 15,
        "system_type": 1,
        "status": 1,
        "is_required": 1,
        "position": 7,
        "title": "Name",
        "name": { "name": "", "lang_params": [] },
        "label": { "name": "", "lang_params": [] },
        "attr_type": 0,
        "items": [],
        "created_at": "2025-03-14 09:00:21",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 34,
        "shop_id": 15,
        "system_type": 3,
        "status": 1,
        "is_required": 2,
        "position": 8,
        "title": "Phone",
        "name": { "name": "", "lang_params": [] },
        "label": { "name": "", "lang_params": [] },
        "attr_type": 0,
        "items": [],
        "created_at": "2025-03-14 09:00:21",
        "updated_at": "2026-08-06 21:16:17"
      },
      {
        "id": 35,
        "shop_id": 15,
        "system_type": 4,
        "status": 1,
        "is_required": 1,
        "position": 9,
        "title": "Message",
        "name": { "name": "", "lang_params": [] },
        "label": { "name": "", "lang_params": [] },
        "attr_type": 0,
        "items": [],
        "created_at": "2025-03-14 09:00:21",
        "updated_at": "2026-08-06 21:16:17"
      }
    ],
    "total": 9,
    "pageSize": 20,
    "totalPage": 1
  },
  "message": "success"
}
```
## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.list` | array | 表单属性列表 |
| `data.list[].id` | int | 属性 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].system_type` | int | 系统类型：1基础-name，2基础-email，3基础-phone，4基础-message，5自定义类型 |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].is_required` | int | 是否必填：1是，2否 |
| `data.list[].position` | int | 显示位置（第几个位置） |
| `data.list[].title` | string | 方案名称（后台标识） |
| `data.list[].name` | object | 标题（前台显示），支持多语言 |
| `data.list[].label` | object | 输入框提示文字（select 等提示文字），支持多语言 |
| `data.list[].attr_type` | int | 表单类型：1Email输入框，2文本输入框，3下拉选项，4多行文本，5单选项，6多选项，7文件上传（系统 4 类型为 0） |
| `data.list[].items` | array | 选项配置（attr_type 3/5/6 时存在，1/2/4 及系统类型为空数组） |
| `data.list[].items[].name` | object | 选项名称，支持多语言 |
| `data.list[].items[].value` | object | 选项值，支持多语言 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. 列表中包含**系统 4 种类型**（system_type 1~4：Name/Phone/Email/Message）和**自定义类型**（system_type 5），按 position 升序排列。
2. 系统 4 种类型的 `attr_type` 为 0，`items` 为空数组；不可删除、不可关闭，只可更改文字内容及是否必填。
3. 多语言字段（name/label/items 的 name/value）语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 查看单个属性详细使用 [contacts自定义表单-详细](./info.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-contactsform/list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

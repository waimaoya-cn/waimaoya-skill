# contacts自定义表单-详细

> 路径：`GET /api/skill/addons-contactsform/info`
> 获取 contacts 自定义表单单个属性的详细信息（按属性 ID）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 属性 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 54,
    "shop_id": 15,
    "system_type": 5,
    "status": 1,
    "is_required": 1,
    "position": 1,
    "title": "颜色下拉条",
    "name": {
      "name": "color",
      "lang_params": []
    },
    "label": {
      "name": "文本输入框 提示文字",
      "lang_params": []
    },
    "attr_type": 3,
    "items": [
      {
        "name": {
          "name": "red",
          "lang_params": []
        },
        "value": {
          "name": "red",
          "lang_params": []
        }
      },
      {
        "name": {
          "name": "blue",
          "lang_params": []
        },
        "value": {
          "name": "blue",
          "lang_params": []
        }
      }
    ],
    "created_at": "2025-07-10 16:58:17",
    "updated_at": "2026-08-06 21:16:17"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 表单属性详细信息 |
| `data.id` | int | 属性 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.system_type` | int | 系统类型：1基础-name，2基础-email，3基础-phone，4基础-message，5自定义类型 |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.is_required` | int | 是否必填：1是，2否 |
| `data.position` | int | 显示位置（第几个位置） |
| `data.title` | string | 方案名称（后台标识） |
| `data.name` | object | 标题（前台显示），支持多语言 |
| `data.label` | object | 输入框提示文字（select 等提示文字），支持多语言 |
| `data.attr_type` | int | 表单类型：1Email输入框，2文本输入框，3下拉选项，4多行文本，5单选项，6多选项，7文件上传（系统 4 类型为 0） |
| `data.items` | array | 选项配置（attr_type 3/5/6 时存在，1/2/4 及系统类型为空数组） |
| `data.items[].name` | object | 选项名称，支持多语言 |
| `data.items[].value` | object | 选项值，支持多语言 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `id` 为属性 ID，可通过 [contacts自定义表单-列表](./list.md) 接口获取。
2. 编辑属性时，建议先调用本接口获取完整数据，修改后再通过 [contacts自定义表单-保存](./save.md) 接口提交（全量更新）。
3. 查询不存在的属性 id 时，接口返回 code = 200、data = null（并非错误）

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-contactsform/info?id=54' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

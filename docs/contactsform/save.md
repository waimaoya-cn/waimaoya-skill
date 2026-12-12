# contacts自定义表单-保存

> 路径：`POST /api/skill/addons-contactsform/save`
> 新建或编辑 contacts 自定义表单属性（全量更新）。

## 请求参数

> 保存 API 的 post 字段中，**标为必填的字段必须提交**；其余字段可省略（服务端有默认值）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 属性 ID；编辑已有属性时必填，新建可不传或传 0 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `is_required` | int | 是 | 是否必填：1是，2否 |
| `position` | int | 否 | 显示在第几个位置，如 2 代表第 2 个位置；不传或传 0 时默认为 1 |
| `title` | string | 是 | 方案名称（后台标识） |
| `name` | object | 是 | 标题（前台显示），支持多语言 |
| `label` | object | 是 | 输入框提示文字（select 等提示文字），支持多语言 |
| `attr_type` | int | 是 | 表单类型：1Email输入框，2文本输入框，3下拉选项，4多行文本，5单选项，6多选项，7文件上传 |
| `items` | array | 否 | 选项配置，不同 attr_type 的 items 值不一样（见下方说明）；缺省为空数组 |

### name / label 多语言字段结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（cn/de/ja 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

### items 选项配置（按 attr_type 区分）

**attr_type 值为 1（Email 输入框）**，items 为空数组：

```json
[]
```

**attr_type 值为 2（文本输入框）**，items 为空数组：

```json
[]
```

**attr_type 值为 3（下拉条）**，items 为选项数组：

```json
[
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
]
```

**attr_type 值为 4（多行文本）**，items 为空数组：

```json
[]
```

**attr_type 值为 7（文件上传）**，items 为空数组：

```json
[]
```

**attr_type 值为 5（单选项）**，items 为选项数组（name 为选项名称，value 为选项值）：

```json
[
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
]
```

**attr_type 值为 6（多选项）**，items 为选项数组：

```json
[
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
]
```

### items 子字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | object | 选项名称，支持多语言（name + lang_params） |
| `value` | object | 选项值，支持多语言（name + lang_params） |

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-contactsform/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 54,
  "status": 1,
  "is_required": 1,
  "position": 2,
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
  ]
}'
```

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 54,
    "status": 1,
    "is_required": 1,
    "position": 2,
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
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的表单属性数据 |
| `data.shop_id` | int | 店铺 ID |
| `data.system_type` | int | 系统类型 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.id` | int | 属性 ID |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.is_required` | int | 是否必填：1是，2否 |
| `data.position` | int | 显示位置 |
| `data.title` | string | 方案名称 |
| `data.name` | object | 标题（前台显示），支持多语言 |
| `data.label` | object | 输入框提示文字，支持多语言 |
| `data.attr_type` | int | 表单类型 |
| `data.items` | array | 选项配置 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：编辑已有属性时建议先调用「详细」接口获取完整数据再提交，未提交的可选字段将使用默认值。
2. 编辑已有属性时，建议先调用 [contacts自定义表单-详细](./info.md) 获取完整数据，修改后再提交。
3. 新建的自定义属性系统类型为 5（system_type 5）；系统 4 种类型（system_type 1~4）不支持删除和关闭，只可更改文字内容及是否必填。
4. 不同 `attr_type` 的 `items` 配置不同：1/2/4/7 为空数组，3/5/6 为选项数组。
5. 系统 4 种类型的 `attr_type` 为 0。
6. 若省略可选字段或将 items 传为空数组，保存接口的即时返回中对应字段可能显示为空字符串 ""（实际存储以「列表」/「详细」接口返回为准，存储值为数组）。

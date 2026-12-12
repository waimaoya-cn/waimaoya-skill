# 商品自定义属性-保存

> 路径：`POST /api/skill/addons-additionattr/save`
> 创建或更新「商品自定义属性」的自定义属性组。不带 `id` 为创建，携带 `id` 为更新。

## 调用流程

- 创建：直接调用本接口，无需携带 `id`。
- 更新：建议先通过 [商品自定义属性-详细](./info.md) 获取属性组完整数据，在此基础上修改后提交（携带 `id`），避免未传字段被重置。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否（更新时必填） | 自定义属性组 id，从 [商品自定义属性-列表](./list.md) 或 [商品自定义属性-下拉条列表](./select-list.md) 获取 |
| `status` | int | 是 | 状态：1 开启，2 关闭 |
| `title` | string | 是 | 自定义属性组名称 |
| `description` | string | 否 | 属性组描述 |
| `attr_info` | array | 是 | 自定义属性配置数组，不能为空；数组内每个元素为一个属性，结构见下方「attr_info 字段说明」 |

### attr_info 字段说明

`attr_info` 为属性数组，每个属性对象包含通用字段和类型专属字段。属性 `type` 支持以下 6 种取值：

| type | 含义 |
|------|------|
| `select` | 下拉选项 |
| `checkbox` | 复选框 |
| `file_upload` | 文件上传 |
| `image_options` | 图片色卡选项 |
| `input_text` | 文本输入框 |
| `text_options` | 文本选项 |

#### 通用字段（所有类型均有）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | string | 是 | 属性类型，取值见上表 |
| `title` | object | 是 | 属性名称，多语言对象：`{"value": "属性名", "language": {}}` |
| `remark` | object | 否 | 属性说明/备注，结构同 `title` |
| `required` | bool | 是 | 是否必填：`true`/`false` |
| `id` | string | 是 | 属性唯一 ID（由前端生成，如 `MXc3RdGCN3CJSrf3CU59Z`） |

#### 各类型专属字段

**select（下拉选项）**

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `select_show_text` | object | 否 | 下拉框提示文字，结构同 `title` |
| `items` | array | 是 | 选项数组，结构见下方「items 通用结构」 |
| `mutil_select` | bool | 否 | 是否多选 |
| `mutil_select_min` | int | 否 | 多选最少选择数（多选时必填，≥1） |
| `mutil_select_max` | int | 否 | 多选最多选择数（未勾选不限时必填） |
| `mutil_select_max_no_limit` | bool | 否 | 是否不限制最大选择数 |

**checkbox（复选框）**

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `items` | array | 是 | 选项数组，结构见下方「items 通用结构」 |
| `mutil_select` | bool | 是 | 是否多选 |
| `mutil_select_min` | int | 否 | 多选最少选择数（多选时必填，≥1） |
| `mutil_select_max` | int | 否 | 多选最多选择数（未勾选不限时必填） |
| `mutil_select_max_no_limit` | bool | 否 | 是否不限制最大选择数 |

**file_upload（文件上传）**

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `price` | number | 否 | 上传附加价格，可为小数，不填或 ≤0 时按 0 保存 |
| `max_upload_file_count` | int | 是 | 最大上传文件数（必须 ≥1） |

**image_options（图片色卡选项）**

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `items` | array | 是 | 选项数组，结构见下方「image_options 的 items 结构」 |
| `img_size` | string | 是 | 色卡尺寸（如 `"80"`，数字字符串） |
| `mutil_select` | bool | 是 | 是否多选 |
| `mutil_select_min` | int | 否 | 多选最少选择数（多选时必填，≥1） |
| `mutil_select_max` | int | 否 | 多选最多选择数 |
| `mutil_select_max_no_limit` | bool | 否 | 是否不限制最大选择数 |

**input_text（文本输入框）**

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `default_value` | string | 否 | 默认值 |
| `input_show_text` | object | 否 | 输入框提示文字，结构同 `title` |
| `max_character_count` | int | 否 | 最大输入字符数 |
| `price` | number | 否 | 附加价格，可为小数，不填或 ≤0 时按 0 保存 |

**text_options（文本选项）**

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `items` | array | 是 | 选项数组，结构见下方「items 通用结构」 |
| `mutil_select` | bool | 是 | 是否多选（必须为布尔值） |
| `mutil_select_min` | int | 条件必填 | 多选最少选择数（多选时必填，≥1） |
| `mutil_select_max` | int | 条件必填 | 多选最多选择数（未勾选不限时必填） |
| `mutil_select_max_no_limit` | bool | 否 | 是否不限制最大选择数 |

#### items 通用结构（select / checkbox / text_options）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | string | 是 | 选项 ID：第一项通常传 `1`（提交数字 `1` 会保留），新增项由前端生成随机字符串（如 `deGqm9RFw8dHvWBZVCASv`）；重复的数字 ID 会被系统替换为随机字符串 |
| `item_value` | object | 是 | 选项显示文字，多语言对象：`{"value": "选项文字", "language": {}}` |
| `price` | number | 是 | 选项附加价格，可为小数（如 11.5）或 0 |

#### image_options 的 items 结构

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | string | 是 | 选项 ID，规则同 items 通用结构 |
| `type` | string | 是 | 子项类型：`image`（图片）或 `color`（色卡） |
| `image` | string | 条件必填 | 图片路径（`type=image` 时必填；`type=color` 时为空字符串） |
| `color_value` | string | 条件必填 | 色卡颜色值，如 `#FAFBFB`（`type=color` 时必填；`type=image` 时为空字符串） |
| `item_value` | object | 是 | 选项显示文字，多语言对象 |
| `price` | number | 是 | 选项附加价格，可为小数（如 11.5）或 0 |

## 请求示例

### 创建（不带 id）

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-additionattr/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "title": "自定义属性组名称",
  "description": "属性组描述",
  "attr_info": [
    {
      "type": "input_text",
      "title": {"value": "属性名", "language": []},
      "remark": {"value": "", "language": []},
      "required": true,
      "price": 0,
      "id": "自定义唯一ID"
    }
  ]
}'
```

### 更新（携带 id）

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-additionattr/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 77,
  "status": 1,
  "title": "自定义属性组名称",
  "description": "属性组描述",
  "attr_info": [
    {
      "type": "input_text",
      "title": {"value": "属性名", "language": []},
      "remark": {"value": "", "language": []},
      "required": true,
      "price": 0,
      "id": "自定义唯一ID"
    }
  ]
}'
```

## 返回示例

```json
{
  "code": 200,
  "data": {
    "shop_id": 15,
    "status": 1,
    "title": "自定义属性组名称",
    "description": "属性组描述",
    "attr_info": [
      {
        "type": "input_text",
        "title": {"value": "属性名", "language": []},
        "remark": {"value": "", "language": []},
        "required": true,
        "price": 0,
        "id": "自定义唯一ID"
      }
    ],
    "type": 1,
    "created_at": "2026-08-08 12:29:11",
    "updated_at": "2026-08-08 12:29:11",
    "id": 77
  },
  "message": "success"
}
```

返回的 `data` 中 `id` 为保存成功的自定义属性组 id；`type` 为属性组类型（1 为商品自定义属性）。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 保存成功的自定义属性组 id |
| `data.shop_id` | int | 店铺 id |
| `data.status` | int | 状态：1 开启，2 关闭 |
| `data.title` | string | 自定义属性组名称 |
| `data.description` | string | 属性组描述 |
| `data.attr_info` | array | 保存后的自定义属性配置数组 |
| `data.type` | int | 属性组类型（1 为商品自定义属性） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意

1. `attr_info` 为复杂 JSON 结构，保存时接口会校验：不能为空数组、每个属性的 `type` 必须合法、`title.value` 不能为空、`required` 必须为布尔值；选项类属性（如 `checkbox`、`select`）还需提供非空的 `items`。
2. 保存成功返回的完整数据可通过 [商品自定义属性-详细](./info.md) 再次获取。
3. 携带 `id` 即为更新：更新不存在的 `id` 时保存失败，返回错误码 `103802002`（collection update fail）；不带 `id` 时接口按创建处理（不会报错）。
4. 更新时 `attr_info` 为完整替换：提交的 `attr_info` 会整体覆盖原配置，请确保传入完整的属性配置。
5. 保存时系统会对属性/选项的 `id` 做唯一化处理：提交数字 `1` 的项保留原值，重复的数字 ID 会被替换为随机字符串；选项数组与 `items` 内价格 `price` 可传小数（如 `11.5`）。
6. 可参考以下已验证的属性组（已保留，可直接调用详情接口查看结构）：全类型示例（id=78）、文本输入框示例（id=79）、图片色卡示例（id=80）。

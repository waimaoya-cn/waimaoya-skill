# 订单结账备注-保存

> 路径：`POST /api/skill/addons-orderremark/save`
> 新增或更新订单结账备注方案。携带 `id` 为更新已有方案，不带 `id` 为新增方案。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 备注方案 ID，**更新时必传**，新增时无需传递 |
| `name` | string | 是 | 方案名称 |
| `is_required` | int | 是 | 是否必填：1是，2否 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `type` | int | 是 | 备注类型：1代表文本输入框，2代表固定日期范围，3代表日期范围；请按 1/2/3 使用 |
| `config` | object | 否 | 日期配置（type=2 或 3 时使用），详见下方说明 |
| `title` | object | 是 | 标题，多语言对象，结构：`{"name": "标题", "lang_params": {}}` |
| `description` | object | 否 | 描述，多语言对象（选填），结构同 `title` |
| `input_label` | object | 是 | Label 名称，多语言对象，结构同 `title` |
| `is_all_country` | int | 是 | 支持的国家：1代表所有国家，2代表指定国家 |
| `country_codes` | array | 条件必填 | 指定的国家代码数组（is_all_country=2 时必填） |
| `position` | int | 否 | 权重，不传时默认为 0 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 9,
    "shop_id": 15,
    "name": "只有中国",
    "type": 1,
    "status": 2,
    "is_required": 1,
    "title": {
      "name": "标题-权重3",
      "lang_params": []
    },
    "description": {
      "name": "5555",
      "lang_params": []
    },
    "input_label": {
      "name": "Label 名称-权重3",
      "lang_params": []
    },
    "is_all_country": 1,
    "country_codes": ["CN"],
    "position": 3,
    "created_at": "2023-11-29 06:10:40",
    "updated_at": "2025-11-01 08:52:57",
    "config": []
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的备注方案完整数据 |
| `data.id` | int | 备注方案 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [订单结账备注-详情](./info.md) 的 data 字段一致。

当 `type` 值为 2 或者 3 时按对应类型填写配置：

## 附加表格（枚举/配置）

| 参数 | 说明 |
|------|------|
| start_time | 固定日期范围-开始时间，格式：毫秒级的 Unix 时间戳，type=2 时使用 |
| end_time | 固定日期范围-结束时间，格式：毫秒级的 Unix 时间戳，type=2 时使用 |
| type_3_start_time | 相对日期范围-开始天数，type=3 时使用 |
| type_3_end_time | 相对日期范围-结束天数，type=3 时使用 |

## 注意
1. `name`、`is_required`、`status`、`type`、`title`、`input_label`、`is_all_country` 均为必填；`position` 选填（不传时默认为 0）。
2. `type` 仅支持 1/2/3（代码只校验非空，传入其他值也能保存成功，但前台不会按预期渲染，请勿使用 1/2/3 以外的值）。
3. `config` 选填：当 `type=2`（固定日期范围）或 `type=3`（日期范围）时应传配置，type=2 使用 `start_time`/`end_time`（毫秒级 Unix 时间戳）；type=3 使用 `type_3_start_time`/`type_3_end_time`（相对天数）。
4. `country_codes` 仅在 `is_all_country=2`（指定国家）时必填。
5. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
6. 更新时建议先通过 [订单结账备注-详情](./info.md) 获取方案完整数据，在此基础上修改需要变更的字段后再提交；请勿直接携带部分字段调用更新，以免未传字段被重置。
7. 保存返回的 `config` 为原始存储值：未传时返回空字符串 `""`；通过详情接口获取时为空数组 `[]`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-orderremark/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 9,
  "name": "只有中国",
  "is_required": 1,
  "status": 2,
  "type": 1,
  "title": {
    "name": "标题-权重3",
    "lang_params": []
  },
  "description": {
    "name": "5555",
    "lang_params": []
  },
  "input_label": {
    "name": "Label 名称-权重3",
    "lang_params": []
  },
  "is_all_country": 1,
  "country_codes": ["CN"],
  "position": 3
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [订单结账备注-详情](./info.md) 获取方案完整数据，在此基础上修改需要变更的字段后再提交；请勿直接携带部分字段调用更新，以免未传字段被重置。
2. **type 仅校验非空（实测）**：传 9 等非法值也能保存成功但前台不渲染，只应传 1/2/3。
3. 更新建议先 info 全量提交（部分字段可能被重置）。
# 模版装修-模板文件内容-删除

> 路径：`POST /api/skill/theme-liquid/delete-file`
> 删除指定店铺模板中二次开发的文件。本 API 只对二次开发文件（`develop_tree` 中的文件）生效，存在两种情况：

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 店铺模板 ID。从 [店铺模版-列表](./shop-list.md)  获取 |
| `dir_name` | string | 是 | 文件夹名称。有效值：`assets`、`config`、`layout`、`locales`、`sections`、`snippets`、`templates` |
| `file_name` | string | 是 | 要删除的文件名称。从 [模版装修-模板文件树](./file-tree.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]` |

## 注意

### 删除行为

删除二次开发文件的两种场景：

1. **系统原有文件 + 二次开发修改** → 删除后文件仍存在，内容恢复为系统默认
2. **二次开发新建文件** → 删除后文件彻底移除，文件树中不再显示

### 其他注意

1. `file_name` 从 [模版装修-模板文件树](./file-tree.md) 获取
2. 删除操作不可恢复，请谨慎操作
3. 只能删除 `develop_tree` 中的二次开发文件，系统原始文件不可直接删除

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/theme-liquid/delete-file' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"theme_id":"832","dir_name":"templates","file_name":"affiliate_apply.json"}'
```

## 补充说明（实测/建议）
1. > ⚠️ 删除操作不可恢复。系统原始文件不可直接删除。
2. ⚠️ 只能删除 `develop_tree` 中的文件。系统原始文件不可直接删除。
3. ⚠️ 删除操作不可恢复。
4. 删除后建议调用 [文件树](./file-tree.md) 确认结果。
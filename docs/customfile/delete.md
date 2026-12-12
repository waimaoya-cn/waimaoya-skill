# 自定义文件-删除

> 路径：`POST /api/skill/addons-customfile/delete`
> 删除一个或多个自定义文件。支持批量删除。**操作不可逆，请谨慎使用。**

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | 要删除的记录 ID 数组，通过 [列表](./list.md) 获取 |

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
1. 支持批量删除，传入多个 ID 即可
2. 删除操作不可恢复
3. ID 通过 [列表](./list.md) 获取

## 请求示例

### 删除单个

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-customfile/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[18]}'
```

### 批量删除

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-customfile/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[18,19,20]}'
```

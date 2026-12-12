# contacts自定义表单-保存配置

> 路径：`POST /api/skill/addons-contactsform/set`
> 保存 contacts 自定义表单插件的开关状态。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件状态：1开启，2关闭 |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 开启插件后，前台 contacts 页面即可展示自定义表单属性。
2. 表单属性的新建/编辑使用 [contacts自定义表单-保存](./save.md) 接口。
3. 保存前建议先通过 [contacts自定义表单-获取配置](./get.md) 获取当前开关状态，修改后再提交保存（获取配置与保存配置配对使用）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-contactsform/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1
}'
```

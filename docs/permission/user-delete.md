# 权限-操作员删除

> 路径：`POST /api/skill/system-user/delete-user`
> 此接口用于批量删除后台操作员（管理员用户）

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 要删除的操作员 ID 数组，支持批量删除 |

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
| `data` | array | 返回数据，目前为空数组 |

## 注意
1. `ids` 为必填，支持传入多个操作员 ID 进行批量删除
2. 使用非空正整数数组；不要使用普通后台接口的逗号分隔字符串。其他店铺账号、主账号或非法ID会拒绝，不跳过错误ID继续删除。
3. 全权限操作员也可按当前店铺授权删除；删除不会撤销独立店铺Skill Token。删除前核对账号与范围，沿用统一确认门禁。
4. 成功后查列表核对。超时或报错时先查实际剩余账号，不盲目重复删除，也不把所有“详情失败”都等同于删除成功。

## 请求示例

```bash
node scripts/proxy/api-doc.js --api=permission/user-delete
node scripts/proxy/api-call.js POST /api/skill/system-user/delete-user --data <UTF-8请求文件>
```

请求文件示例：`{"ids":[144,143]}`。所有ID仅为占位，必须替换为本店待删除账号。

## 补充说明（实测/建议）
1. > ⚠️ 支持批量删除，操作不可逆。参数名用 `ids`（复数）。

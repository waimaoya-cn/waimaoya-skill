# 权限-操作员更新状态

> 路径：`POST /api/skill/system-user/update-user-status`
> 此接口用于更新单个操作员（管理员用户）的启用/关闭状态

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 操作员 ID |
| `status` | int | 是 | 操作员状态。`1` = 开启，`2` = 关闭 |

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
1. `id` 和 `status` 均为必填
2. 此接口仅用于修改操作员状态，不修改其他信息
3. `status` 为 int 类型，`1` 开启，`2` 关闭
4. 只操作本店子操作员；全权限账号仍是操作员，不得传主账号或其他店铺账号ID。禁用后普通登录Token不能继续使用，但不会撤销独立店铺Skill Token。
5. 成功后调用get-user-info按id核对状态；失败/超时先回读再决定下一步。

## 请求示例

```bash
node scripts/proxy/api-doc.js --api=permission/user-status
node scripts/proxy/api-call.js POST /api/skill/system-user/update-user-status --data <UTF-8请求文件>
```

请求文件示例：`{"id":145,"status":2}`。ID替换为当前店铺真实ID，沿用统一确认门禁。

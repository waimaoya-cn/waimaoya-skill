# 权限-操作员详细

> 路径：`GET /api/skill/system-user/get-user-info`
> 此接口用于获取指定操作员（管理员用户）的详细信息

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 操作员 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 20,
        "username": "waimaoya111",
        "type": 3,
        "nickname": "waimaoya11122",
        "status": 1,
        "avatar_img": "",
        "remark": "",
        "permission_type": 1,
        "role_id": 0
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 操作员详情 |
| `id` | int | 操作员 ID |
| `username` | string | 登录账号，不限定为邮箱 |
| `nickname` | string | 用户昵称 |
| `permission_type` | int | 1本店全部权限，2自定义权限 |
| `role_id` | int | 本店角色ID；全权限为0 |
| `type` | int | 用户类型。`3` = 普通管理员 |
| `status` | int | 用户状态。`1` = 开启，`2` = 关闭 |
| `avatar_img` | string | 头像图片路径，空字符串表示未设置 |
| `remark` | string | 备注信息，空字符串表示无备注 |

## 注意
1. GET 请求，`id` 通过 query string 传递，必填
2. `password` 字段不会在返回中显示
3. 返回权限范围和角色；只读取本店操作员，其他店铺或主账号不可读取。

## 请求示例

```bash
node scripts/proxy/api-doc.js --api=permission/user-info
node scripts/proxy/api-call.js GET "/api/skill/system-user/get-user-info?id=20"
```

# 客户管理 (Customer)

前台商城注册的顾客账户管理。

## API 一览

### 客户 CRUD

| 操作 | 路径 | 方法 | 文档 |
|------|------|------|------|
| 客户列表 | `/api/skill/customer/get-customer-list` | GET | [customer-list.md](./customer/list.md) |
| 客户详情 | `/api/skill/customer/get-customer-info` | GET | [customer-info.md](./customer/info.md) |
| 创建客户 | `/api/skill/customer/create-customer` | POST | [customer-create.md](./customer/create.md) |
| 更新客户 | `/api/skill/customer/update-customer` | POST | [customer-update.md](./customer/update.md) |
| 删除客户 | `/api/skill/customer/delete-customer` | POST | [customer-delete.md](./customer/delete.md) |

### 关联数据

| 操作 | 路径 | 方法 | 文档 |
|------|------|------|------|
| 客户订单列表 | `/api/skill/customer/get-order-list` | GET | [customer-order-list.md](./customer/order_list.md) |
| 收货地址列表 | `/api/skill/customer/get-address-list` | GET | [customer-address-list.md](./customer/address_list.md) |
| 留言列表 | `/api/skill/customer/get-contacts-list` | GET | [customer-contacts-list.md](./customer/contacts_list.md) |
| 留言详情 | `/api/skill/customer/get-contacts-info` | GET | [customer-contacts-info.md](./customer/contacts_info.md) |
| 更改留言状态 | `/api/skill/customer/change-contacts-status` | POST | [customer-contacts-status.md](./customer/contacts_status.md) |

## 注意事项

1. `customer_id` 通过 [客户列表](./customer/list.md) 获取
2. ⚠️ 删除客户**不可恢复**，请谨慎操作
3. 更新客户为**部分更新**（只传需修改字段）；`email`：邮箱注册类型不可修改、手机号注册类型可修改；`status` 不可通过 update 修改
4. 创建客户时邮箱不可重复，重复会失败
5. 客户订单列表只返回摘要（不含明细/地址），完整订单需等订单模块
6. 订单数 (`order_count`) 和金额 (`order_amount`) 由脚本每小时计算，非实时
7. 收货地址 `is_default` 为 `1` 是默认地址
8. 留言 `custom_attrs` 为可变数组，内容取决于店铺后台配置，可能为空
9. 先用后付 (`payafteruse_*`) 需安装先用后付插件才有效

## 客户状态枚举

| 值 | 说明 |
|:--:|------|
| `1` | 激活状态 |
| `2` | 注册待激活 |
| `3` | 订阅待激活 |
| `4` | 下单创建待激活 |
| `5` | 后台创建待激活 |
| `6` | 下载文件待激活 |

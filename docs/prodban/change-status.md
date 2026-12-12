# 商品禁售-更改状态

> 路径：`POST /api/skill/addons-prodban/change-status`
> 启用或停用禁售方案。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 禁售方案 ID |
| `status` | int | 是 | 目标状态：1 = 开启，2 = 关闭；传 0 或其他非 1/2 值会报错（code 110002007） |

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
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | array | 返回数据，成功时为空数组 |

## 注意

- 方案状态（status）与插件总开关（配置 status）是两层控制，方案状态为 1 且插件总开关为 1 时，方案才会生效
- 关闭的方案（status = 2）前台不再执行禁售逻辑，但方案配置与商品关联关系会保留，重新开启即可恢复
- status 仅接受 1（开启）和 2（关闭），传 0 返回 code = 110002007（message: prodban change status fail | status error）

## 请求示例

```bash
curl --location --request POST 'https://your-domain.com/apimanager666/api/skill/addons-prodban/change-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id":14,"status":1}'
```

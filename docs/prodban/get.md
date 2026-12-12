# 商品禁售-获取配置

> 路径：`GET /api/skill/addons-prodban/get`
> 获取商品禁售插件的开关状态。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | object | 返回数据 |
| `data.status` | int | 插件开关状态：1 = 开启，2 = 关闭 |

## 注意

- 插件开关（status）是全局总开关，关闭后所有禁售方案均不生效
- 修改开关状态请调用「保存配置」接口

## 请求示例

```bash
curl --location --request GET 'https://your-domain.com/apimanager666/api/skill/addons-prodban/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

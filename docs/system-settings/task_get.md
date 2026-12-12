# 系统-task设置-获取

> 路径：`GET /api/skill/system-setting/task-get`
> 此接口用于获取系统任务设置，目前包含缓存刷新方式配置。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "reflush_cache_type": 2
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.reflush_cache_type` | int | 缓存刷新方式。`1` = 自刷新 cache（不推荐，非常耗费 Redis 资源），`2` = task 执行完成后自动刷新店铺缓存（推荐），`3` = task 执行完成后手动刷新店铺缓存 |

## 注意
1. `reflush_cache_type = 2` 为推荐方式，task 执行完成后自动刷新
2. `reflush_cache_type = 1` 会持续自刷新，极度消耗 Redis 资源，不推荐使用
3. `reflush_cache_type = 3` 需要手动调用 [刷新系统缓存](../shop-info/reflush_cache.md)

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-setting/task-get' \
--header 'skill-access-token: {your-skill-access-token}'
```

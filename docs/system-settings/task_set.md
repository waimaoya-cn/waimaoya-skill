# 系统-task设置-保存

> 路径：`POST /api/skill/system-setting/task-set`
> 此接口用于保存系统任务设置，目前可配置缓存刷新方式。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `reflush_cache_type` | int | 是 | 缓存刷新方式。`1` = 自刷新 cache（不推荐，非常耗费 Redis 资源），`2` = task 执行完成后自动刷新店铺缓存（推荐），`3` = task 执行完成后手动刷新店铺缓存 |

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
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据（成功时为空数组） |

## 注意
1. 推荐值为 `2`（task 执行完成后自动刷新），平衡性能与便捷性
2. 值 `1`（自刷新）会持续消耗 Redis 资源，不建议生产环境使用
3. 值 `3`（手动刷新）需手动调用  [刷新系统缓存](../shop-info/reflush_cache.md)

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-setting/task-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "reflush_cache_type": 2
}'
```

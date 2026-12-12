# 电商平台导流-平台-排序

> 路径：`POST /api/skill/addons-thirdbuy/sort-platform`
> 对店铺已添加的平台进行排序，控制平台在商品详情页的展示顺序。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `sorts` | array | 是 | 排序数组 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `sorts[].id` | int | 是 | 平台 ID |
| `sorts[].position` | int | 是 | 排序值，从 1 开始，数字越小越靠前 |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `sorts` 数组需要包含全部已添加平台的排序（包括未开启的平台），否则未包含的平台可能被重置。
2. 平台 ID 可通过 [电商平台导流-平台-列表](./platform-list.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/sort-platform' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "sorts": [
    {"id": 85, "position": 1},
    {"id": 80, "position": 2},
    {"id": 84, "position": 3},
    {"id": 83, "position": 4},
    {"id": 82, "position": 5},
    {"id": 81, "position": 6},
    {"id": 79, "position": 7},
    {"id": 78, "position": 8},
    {"id": 77, "position": 9},
    {"id": 76, "position": 10}
  ]
}'
```

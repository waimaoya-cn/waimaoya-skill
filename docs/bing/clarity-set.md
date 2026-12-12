# bing-Clarity-保存配置

> 路径：`POST /api/skill/addons-bing/clarity-set`
> 保存 bing Clarity（微软 Clarity 用户行为分析）配置（开启状态、Clarity JS 代码）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `clarity_status` | int | 是 | 开启状态：1开启，2关闭 |
| `clarity_code` | string | 是 | Clarity JS 代码 |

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
1. `clarity_status`、`clarity_code` 均为必填。
2. `clarity_code` 为 Clarity JS 代码（从 Clarity 后台获取的完整 script 代码）。
3. 保存前建议先通过 [bing-Clarity-获取配置](./clarity-get.md) 获取当前配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-bing/clarity-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "clarity_status": 1,
  "clarity_code": "<script type=\"text/javascript\"> (function(c,l,a,r,i,t,y){ c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}; t=l.createElement(r);t.async=1;t.src=\"https://www.clarity.ms/tag/\"+i; y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, \"clarity\", \"script\", \"omilh03rmx\");</script>"
}'
```

## 补充说明（实测/建议）
1. 保存前建议先通过 [bing-Clarity-获取配置](./clarity-get.md) 获取当前配置，在此基础上修改后提交。
2. **按字段更新（实测）**：缺 clarity_code 时保留原代码，不会清空。
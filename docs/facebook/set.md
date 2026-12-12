# facebook-保存配置

> 路径：`POST /api/skill/addons-facebook/set`
> 保存 facebook 像素配置（支持多 pixel，可在不同页面设置不同 pixel）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `configs` | array | 是 | 配置数组，必填 |
| `pixel_id` | string | 是 | facebook pixel id |
| `page_type` | string | 是 | 绑定页面类型，all 代表全部页面类型，其他为具体的页面类型（如 home 就是首页），通过 [页面类型列表](../shop-info/page_types.md) 获取 |
| `fca_status` | int | 是 | 转化 API 开启状态：1开启，2关闭 |
| `fca_test_event_code` | string | 否 | 转化 API 测试事件 Code |
| `fca_access_token` | string | 否 | 转化 API Access Token |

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
1. `configs` 为配置数组，必填。缺省 `configs` 时接口返回成功但会**清空所有像素配置**，请务必完整提交当前全部配置。
2. facebook 支持多 pixel，可以在不同的页面设置不同的 pixel。
3. 对于 facebook 的数据收集，默认通过 js 方式进行数据收集；由于 iOS14 加入了用户可以屏蔽追踪的功能，导致 facebook js 收集数据受阻，可以通过服务器发送 facebook 收集的数据（通过 fb 提供的转化 API 发送用户数据）：
   - **优点**：facebook 收集的数据将会比较全面。
   - **缺点**：数据的发送是通过服务端发送的，因此会增加服务器的负载。
   - 使用转化 API 功能，需要开启字段 `fca_status`（1开启）。
4. 保存前建议先通过 [facebook-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-facebook/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "configs": [
    {
      "fca_access_token": "qqqqqqqq",
      "fca_status": 1,
      "fca_test_event_code": "112233",
      "pixel_id": "32424234",
      "page_type": "all"
    },
    {
      "pixel_id": "98989898",
      "page_type": "home",
      "fca_test_event_code": "",
      "fca_status": 2,
      "fca_access_token": ""
    }
  ]
}'
```

## 补充说明（实测/建议）
1. 保存前建议先通过 [facebook-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
2. **⚠️ 整体覆盖（实测确认）**：提交的 configs 替换全部像素；**缺省 configs（如 `{}`）会清空所有像素配置**（已实测：2 条像素被清为 0）。必须先 [get](./get.md) 再完整提交。
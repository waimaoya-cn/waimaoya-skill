# 尺码表-更新

> 路径：`POST /api/skill/addons-sizechart/update`
> 更新「尺码表」插件的尺码表。尺码表，并不仅仅是服装尺码长度，还包含重量，体积等单位。前台商城，商品详情页，可看到尺码表，点击尺码表按钮后，即可在弹窗，看到尺码表的详细信息，您可以点击 CM、IN 进行长度单位的换算。

## 请求参数

请求体为 JSON 对象，参数说明如下：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 尺码表 id，从 [尺码表-列表](./list.md) 获取 |
| `status` | int | 是 | 状态：`1` 开启，`2` 关闭 |
| `name` | String | 是 | 尺码表名称 |
| `priority` | int | 是 | 权重，值越高越优先被商品匹配（商品存在于多个不同的尺码表，则优先匹配 priority 的值高的） |
| `icon_name` | Object | 是 | 图标名称 && icon 类型，支持多语言。详细说明见下方「icon_name 字段说明」 |
| `icon_type` | int | 是 | 尺码表图标类型：`1` 常见图标，`2` 自定义图标 |
| `icon_image` | String | 条件 | 图标路径，`icon_type` 的值为 2 的时候必填且有效。如果不是 http 开头，那么可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`api_base_url`，拼接得到图片的完整 url |
| `product_type` | int | 是 | 商品关联类型：`1` 全部商品，`2` 指定商品专辑，`3` 指定商品 |
| `collection_ids` | Array | 条件 | 商品专辑 id 数组，`product_type` 值为 2 时必填且有效，商品专辑 id 数组通过 api：[商品专辑-列表](../collections/list.md) |
| `product_ids` | Array | 条件 | 商品 id 数组，`product_type` 值为 3 时必填且有效，通过 api：[商品-列表](../products/api/product-list.md) |
| `size_info` | Array | 是 | 尺码表显示的详细内容，是一个 json 结构，该结构比较复杂。详细说明见下方「size_info 字段说明」 |
### icon_name 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `icon_name.name` | String | 图标名称 |
| `icon_name.language` | Object | 图标名称的多语言数据 |
| `icon_name.iconType` | int | icon 图标的类型，当 `icon_type` 为 1 常见图标的时候有效 |

### size_info 字段说明

`size_info` 是尺码表显示的详细内容，是一个 JSON 结构，数组的每一个子项是一块显示内容：

| 字段 | 类型 | 说明 |
|------|------|------|
| `l_id` | String | id 排序字段，`1` 代表在最上面显示内容 |
| `type` | String | 尺码表显示内容部分的类型，目前支持 3 种类型：`image` 是图片，`table` 是表格形式，`text` 是多行文本 |
| `image` | String | 显示的图片，当 `type` 为 `image` 的时候，该字段有效，显示图片 url 路径。如果不是 http 开头，那么可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`api_base_url`，拼接得到图片的完整 url |
| `value` | Object | 文本内容，当 `type` 为 `text` 的时候，该字段有效，显示的文本内容（含 `text` 默认文本与 `languages` 多语言） |
| `header` | Object | 头部部分，当 `type` 为 `table` 的时候，该字段有效，显示的表格的页眉部分的文字显示（注意不是表格内容本身，而是在表格的上面显示的一段文字内容），支持多语言 |
| `footer` | Object | 尾部部分，当 `type` 为 `table` 的时候，该字段有效，显示的表格的页尾部分的文字显示（注意不是表格内容本身，而是在表格的下面显示的一段文字内容），支持多语言 |
| `tables` | Object | 表格内容部分，当 `type` 为 `table` 的时候，该字段有效，详细说明见下方「tables 字段说明」 |
| `units_conversion_status` | int | 单位转化开启状态：`1` 开启，`2` 关闭 |
| `units_type` | String | 单位类型，通过 api：[尺码表-单位-详细](./unit-info.md)，得到单位下拉条数据，然后进行选择，譬如：`length` |
| `units_default` | String | 默认单位，选择单位类型：`units_type` 后，通过 api：[尺码表-单位-详细](./unit-info.md)，返回值 `types`，得到单位下拉条数据，得到该单位类型下的单位，然后通过返回值 `details`，得到详细的单位类型 |
| `units_conversion` | String | 切换单位，也就是将默认单位转换成切换单位，譬如：尺码表的长度，将 cm 切换成 m。选择单位类型：`units_type` 后，通过 api：[尺码表-单位-详细](./unit-info.md)，返回值 `types`，得到单位下拉条数据，得到该单位类型下的单位，然后通过返回值 `details`，得到详细的单位类型 |

注意：`units_default` 的值，需要和 `units_conversion` 的值不同，也就是不要值相等（值如果相等，那么切换单位，查看不同单位下的值，就没有意义了）。切换单位是为了兼顾不同用户，譬如：中国人看 cm，英国人看英尺。

### tables 字段说明

`tables.tables` 的值：
- 这是一个数组，每一个子项，对应表格的一个行数据，举例：3 个子项就代表表格的三个行。

`tables.tables` 的子项，对这个子项做分析：
- 这是一个数组，每一个子项是一个对象，对应表格的一个单元格，譬如：第一个子项，是该行的第一个单元格（该行的第一列），第二个子项，是该行的第二个单元格（该行的第二列）。

单元格：

| 字段 | 类型 | 说明 |
|------|------|------|
| `key` | String | 单元格显示的文字（默认单位） |
| `languages` | Object | `key` 字段对应的多语言数据 |
| `key2` | String | 单元格显示的文字（转换单位），用户对尺码表，点击切换单位，则显示 `key2` 的值，譬如：默认单位是 m，切换是 cm，那么，`key` 里面是 m 单位的值，`key2` 是 cm 单位的值 |
| `languages2` | Object | `key2` 字段对应的多语言数据 |

#### key 与 key2 的计算说明

`key` 和 `key2` 的值，是通过 `units_default`（默认单位）和 `units_conversion`（切换单位）的比率进行计算出来的，转换比率通过 api：[尺码表-单位-转换比率](./unit-ratio.md) 获取。

譬如：
```json
"units_default": "cm",
"units_conversion": "m"
```

通过 [尺码表-单位-转换比率](./unit-ratio.md) 得到 m 和 cm 的转换比率是 100（1 米 = 100 厘米），然后就可以计算出来 `key2` 的值。

例如单元格：
```json
{
    "key": "180",
    "languages": [],
    "key2": 1.8,
    "languages2": []
}
```

默认单位为 cm，`key` 填写 180（180 厘米），切换单位为 m，通过转换比率计算：`key2 = key ÷ 100 = 180 ÷ 100 = 1.8`（1.8 米）。

因此，用户只需要填写 `key` 的值，`key2` 根据 api 的比率，自动计算填写即可。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 17,
        "shop_id": 15,
        "status": 1,
        "name": "尺码表新建",
        "priority": 1,
        "icon_name": {
            "name": "Size Guide",
            "language": {
                "cn": "图标名称"
            },
            "iconType": 3
        },
        "icon_type": 2,
        "icon_image": "/product/15/image/2025/09/05/b25bdfd2561d71767078e8eb82cb3aa9.webp",
        "product_type": 2,
        "collection_ids": [
            401,
            400
        ],
        "product_ids": "",
        "size_info": [
            {
                "l_id": "1",
                "type": "image",
                "image": "/common/15/image/2023/10/14/16eed37986b095c0a544bbdf651f136e.jpg"
            },
            {
                "l_id": "2",
                "type": "table",
                "header": {
                    "name": "尺码数据（单位：cm）",
                    "languages": []
                },
                "footer": {
                    "name": "温馨提示：因个人体型差异及穿衣习惯不同，请参考尺码表和自身习惯选择，如有疑问请联系客服",
                    "languages": []
                },
                "tables": {
                    "tables": [
                        [
                            {
                                "key": "尺码",
                                "languages": []
                            },
                            {
                                "key": "胸围",
                                "languages": []
                            },
                            {
                                "key": "腰围",
                                "languages": []
                            },
                            {
                                "key": "袖长",
                                "languages": []
                            },
                            {
                                "key": "袖口",
                                "languages": []
                            }
                        ],
                        [
                            {
                                "key": "XS",
                                "languages": []
                            },
                            {
                                "key": "78",
                                "languages": []
                            },
                            {
                                "key": "67",
                                "languages": []
                            },
                            {
                                "key": "34.5",
                                "languages": []
                            },
                            {
                                "key": "26",
                                "languages": []
                            }
                        ],
                        [
                            {
                                "key": "S",
                                "languages": []
                            },
                            {
                                "key": "81",
                                "languages": []
                            },
                            {
                                "key": "70",
                                "languages": []
                            },
                            {
                                "key": "35",
                                "languages": []
                            },
                            {
                                "key": "27",
                                "languages": []
                            }
                        ],
                        [
                            {
                                "key": "M",
                                "languages": []
                            },
                            {
                                "key": "85",
                                "languages": []
                            },
                            {
                                "key": "74",
                                "languages": []
                            },
                            {
                                "key": "35.5",
                                "languages": []
                            },
                            {
                                "key": "28",
                                "languages": []
                            }
                        ],
                        [
                            {
                                "key": "L",
                                "languages": []
                            },
                            {
                                "key": "89",
                                "languages": []
                            },
                            {
                                "key": "78",
                                "languages": []
                            },
                            {
                                "key": "36",
                                "languages": []
                            },
                            {
                                "key": "29",
                                "languages": []
                            }
                        ],
                        [
                            {
                                "key": "XL",
                                "languages": []
                            },
                            {
                                "key": "93",
                                "languages": []
                            },
                            {
                                "key": "82",
                                "languages": []
                            },
                            {
                                "key": "36.5",
                                "languages": []
                            },
                            {
                                "key": "30",
                                "languages": []
                            }
                        ]
                    ]
                },
                "units_conversion_status": 1,
                "units_type": "length",
                "units_default": "cm",
                "units_conversion": "in"
            },
            {
                "l_id": "3",
                "type": "text",
                "value": {
                    "text": "You can add descriptive charts to give your customers more information",
                    "languages": []
                }
            },
            {
                "l_id": "TZ_bDy",
                "type": "table",
                "header": {
                    "name": "Size Guide",
                    "languages": []
                },
                "footer": {
                    "name": "Footer",
                    "languages": []
                },
                "tables": {
                    "tables": [
                        [
                            {
                                "key": "Size1",
                                "languages": {
                                    "ja": "サイズ",
                                    "lo": "%S",
                                    "cn": "尺寸",
                                    "id": "Ukuran",
                                    "sv": "Storlek",
                                    "fi": "Koko",
                                    "pl": "Rozmiar",
                                    "en": "Size"
                                },
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "S",
                                "languages": [],
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "M",
                                "languages": [],
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "L",
                                "languages": [],
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "XL",
                                "languages": [],
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "XXL",
                                "languages": [],
                                "key2": "",
                                "languages2": []
                            }
                        ],
                        [
                            {
                                "key": "Width",
                                "languages": {
                                    "ja": "幅",
                                    "lo": "ຫນ້າ",
                                    "cn": "宽度",
                                    "id": "Lebar",
                                    "sv": "Bredd",
                                    "fi": "Leveys",
                                    "pl": "Szerokość",
                                    "en": "Width"
                                },
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "36",
                                "languages": [],
                                "key2": 0.04,
                                "languages2": []
                            },
                            {
                                "key": "38",
                                "languages": [],
                                "key2": 0.04,
                                "languages2": []
                            },
                            {
                                "key": "40",
                                "languages": [],
                                "key2": 0.04,
                                "languages2": []
                            },
                            {
                                "key": "42",
                                "languages": [],
                                "key2": 0.04,
                                "languages2": []
                            },
                            {
                                "key": "58",
                                "languages": [],
                                "key2": 0.06,
                                "languages2": []
                            }
                        ],
                        [
                            {
                                "key": "Height",
                                "languages": {
                                    "ja": "高さ",
                                    "lo": "ລໍ້",
                                    "cn": "高度",
                                    "id": "Tinggi badan",
                                    "sv": "Höjd",
                                    "fi": "Korkeus",
                                    "pl": "Wysokość",
                                    "en": "Height"
                                },
                                "key2": "",
                                "languages2": []
                            },
                            {
                                "key": "155",
                                "languages": [],
                                "key2": 0.15,
                                "languages2": []
                            },
                            {
                                "key": "160",
                                "languages": [],
                                "key2": 0.16,
                                "languages2": []
                            },
                            {
                                "key": "165",
                                "languages": [],
                                "key2": 0.17,
                                "languages2": []
                            },
                            {
                                "key": "170",
                                "languages": [],
                                "key2": 0.17,
                                "languages2": []
                            },
                            {
                                "key": "180",
                                "languages": [],
                                "key2": 0.18,
                                "languages2": []
                            }
                        ]
                    ]
                },
                "units_conversion_status": 2,
                "units_type": "length",
                "units_default": "cm",
                "units_conversion": "m"
            }
        ],
        "created_at": "2023-10-14 16:08:22",
        "updated_at": "2026-08-01 14:56:54"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 更新后的尺码表 id |
| `data` | Object | 更新成功后返回的尺码表完整数据 |

## 注意
1. 更新时必须传入 `id`（尺码表 id），从 [尺码表-列表](./list.md) 获取。
2. `product_type` 商品关联类型：`1` 全部商品，`2` 指定商品专辑，`3` 指定商品。`collection_ids` 在 `product_type` 值为 2 时有效，`product_ids` 在 `product_type` 值为 3 时有效。
3. `icon_image` 图标路径，`icon_type` 的值为 2 的时候有效。如果不是 http 开头，那么可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`api_base_url`，拼接得到图片的完整 url。
4. `size_info` 是尺码表显示的详细内容，是一个 json 结构，该结构比较复杂，字段说明见上文。
5. `units_default` 的值，需要和 `units_conversion` 的值不同，也就是不要值相等（值如果相等，那么切换单位，查看不同单位下的值，就没有意义了）。切换单位是为了兼顾不同用户，譬如：中国人看 cm，英国人看英尺。
6. 单位类型、默认单位、切换单位的选择，通过 [尺码表-单位-详细](./unit-info.md) 获取下拉条数据。
7. 更新前建议先调用 [尺码表-详细](./info.md) 接口获取完整数据，在此基础上修改字段后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-sizechart/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "name": "尺码表新建",
    "priority": 1,
    "icon_name": {
        "name": "Size Guide",
        "language": [],
        "iconType": 5
    },
    "icon_type": 2,
    "icon_image": "/product/15/image/2025/09/05/b25bdfd2561d71767078e8eb82cb3aa9.webp",
    "product_type": 2,
    "collection_ids": [
        401,
        400
    ],
    "product_ids": [],
    "size_info": [
        {
            "l_id": "1",
            "type": "image",
            "image": "/common/15/image/2023/10/14/16eed37986b095c0a544bbdf651f136e.jpg"
        },
        {
            "l_id": "2",
            "type": "table",
            "header": {
                "name": "尺码数据（单位：cm）",
                "languages": []
            },
            "footer": {
                "name": "温馨提示：因个人体型差异及穿衣习惯不同，请参考尺码表和自身习惯选择，如有疑问请联系客服",
                "languages": []
            },
            "tables": {
                "tables": [
                    [
                        {
                            "key": "尺码",
                            "languages": []
                        },
                        {
                            "key": "胸围",
                            "languages": []
                        },
                        {
                            "key": "腰围",
                            "languages": []
                        },
                        {
                            "key": "袖长",
                            "languages": []
                        },
                        {
                            "key": "袖口",
                            "languages": []
                        }
                    ],
                    [
                        {
                            "key": "XS",
                            "languages": []
                        },
                        {
                            "key": "78",
                            "languages": []
                        },
                        {
                            "key": "67",
                            "languages": []
                        },
                        {
                            "key": "34.5",
                            "languages": []
                        },
                        {
                            "key": "26",
                            "languages": []
                        }
                    ],
                    [
                        {
                            "key": "S",
                            "languages": []
                        },
                        {
                            "key": "81",
                            "languages": []
                        },
                        {
                            "key": "70",
                            "languages": []
                        },
                        {
                            "key": "35",
                            "languages": []
                        },
                        {
                            "key": "27",
                            "languages": []
                        }
                    ],
                    [
                        {
                            "key": "M",
                            "languages": []
                        },
                        {
                            "key": "85",
                            "languages": []
                        },
                        {
                            "key": "74",
                            "languages": []
                        },
                        {
                            "key": "35.5",
                            "languages": []
                        },
                        {
                            "key": "28",
                            "languages": []
                        }
                    ],
                    [
                        {
                            "key": "L",
                            "languages": []
                        },
                        {
                            "key": "89",
                            "languages": []
                        },
                        {
                            "key": "78",
                            "languages": []
                        },
                        {
                            "key": "36",
                            "languages": []
                        },
                        {
                            "key": "29",
                            "languages": []
                        }
                    ],
                    [
                        {
                            "key": "XL",
                            "languages": []
                        },
                        {
                            "key": "93",
                            "languages": []
                        },
                        {
                            "key": "82",
                            "languages": []
                        },
                        {
                            "key": "36.5",
                            "languages": []
                        },
                        {
                            "key": "30",
                            "languages": []
                        }
                    ]
                ]
            },
            "units_conversion_status": 1,
            "units_type": "length",
            "units_default": "cm",
            "units_conversion": "in"
        },
        {
            "l_id": "3",
            "type": "text",
            "value": {
                "text": "You can add descriptive charts to give your customers more information",
                "languages": []
            }
        },
        {
            "l_id": "TZ_bDy",
            "type": "table",
            "header": {
                "name": "Size Guide",
                "languages": []
            },
            "footer": {
                "name": "Footer",
                "languages": []
            },
            "tables": {
                "tables": [
                    [
                        {
                            "key": "Size1",
                            "languages": {
                                "ja": "サイズ",
                                "lo": "%S",
                                "cn": "尺寸",
                                "id": "Ukuran",
                                "sv": "Storlek",
                                "fi": "Koko",
                                "pl": "Rozmiar",
                                "en": "Size"
                            },
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "S",
                            "languages": [],
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "M",
                            "languages": [],
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "L",
                            "languages": [],
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "XL",
                            "languages": [],
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "XXL",
                            "languages": [],
                            "key2": "",
                            "languages2": []
                        }
                    ],
                    [
                        {
                            "key": "Width",
                            "languages": {
                                "ja": "幅",
                                "lo": "ຫນ້າ",
                                "cn": "宽度",
                                "id": "Lebar",
                                "sv": "Bredd",
                                "fi": "Leveys",
                                "pl": "Szerokość",
                                "en": "Width"
                            },
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "36",
                            "languages": [],
                            "key2": 0.04,
                            "languages2": []
                        },
                        {
                            "key": "38",
                            "languages": [],
                            "key2": 0.04,
                            "languages2": []
                        },
                        {
                            "key": "40",
                            "languages": [],
                            "key2": 0.04,
                            "languages2": []
                        },
                        {
                            "key": "42",
                            "languages": [],
                            "key2": 0.04,
                            "languages2": []
                        },
                        {
                            "key": "58",
                            "languages": [],
                            "key2": 0.06,
                            "languages2": []
                        }
                    ],
                    [
                        {
                            "key": "Height",
                            "languages": {
                                "ja": "高さ",
                                "lo": "ລໍ້",
                                "cn": "高度",
                                "id": "Tinggi badan",
                                "sv": "Höjd",
                                "fi": "Korkeus",
                                "pl": "Wysokość",
                                "en": "Height"
                            },
                            "key2": "",
                            "languages2": []
                        },
                        {
                            "key": "155",
                            "languages": [],
                            "key2": 0.15,
                            "languages2": []
                        },
                        {
                            "key": "160",
                            "languages": [],
                            "key2": 0.16,
                            "languages2": []
                        },
                        {
                            "key": "165",
                            "languages": [],
                            "key2": 0.17,
                            "languages2": []
                        },
                        {
                            "key": "170",
                            "languages": [],
                            "key2": 0.17,
                            "languages2": []
                        },
                        {
                            "key": "180",
                            "languages": [],
                            "key2": 0.18,
                            "languages2": []
                        }
                    ]
                ]
            },
            "units_conversion_status": 2,
            "units_type": "length",
            "units_default": "cm",
            "units_conversion": "m"
        }
    ],
    "id": "17"
}'
```

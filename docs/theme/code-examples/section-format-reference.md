# 装修卡片格式参考

> 来源：用户提供的 `22.json`（实际 WaiMaoYa 后台保存的 `description_json` 真实数据）。
> 用途：Agent 构建自定义页面时，对照此文件确定每张卡片的**字段名、block 名、默认值格式**。
> 铁律 #9: 所有 section/block 字段必须匹配 schema；schema 查询 > 格式参考 > 自由发挥。

## 核心要点

1. **文本字段格式**：`{ "text": "内容", "lang_params": [] }` — 不是 `{text, lang_params:{en,tw}}`。
   - section settings 的 `heading` / `subheading` / `description` / `title` 等是这种格式。
   - block settings 的文本字段也是这种格式。

2. **图片字段格式**：`{ "src": "", "alt": {"text":"","lang_params":[]}, "width": "", "height": "", "ratio": "", "type": "" }`

3. **链接字段格式**：`{ "url_type": "", "url_value": "", "object_id": "", "object_title": "" }`
   - `url_type`: 空字符串 = 无链接 / `8` = 自定义URL

4. **`lang_params`**: 文本字段的 `lang_params` 为空数组 `[]`，不是 `{en, tw}` 对象。

5. **block name**: 必须是中文 `{"text":"中文名","lang_params":{"en":"English","tw":"繁体"}}`

6. **block type**: 必须与原始 API 定义一致，不可自造。

7. **block_order**: 必须与 blocks 的 key 列表一致。

---

## 1. slider (幻灯片)

```
type: slider
name: {"text":"幻灯片","lang_params":{"en":"Slideshow","tw":"幻燈片"}}

settings:
  cardID, visibility: true, container: "w-full"
  slideshow_height: "medium", show_overlay: false
  dots_position: "bottom", dots_color: "dark", show_dots: true, show_arrows: false
  autorotate: false, autorotate_speed: 5
  use_content_above: false
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 3 items, type=slider_item
  name: {"text":"图片幻灯片","lang_params":{"en":"Image slide","tw":"圖片幻燈片"}}
  settings:
    background: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
    mb_background: (同上)
    content_in_container: false
    content_position: "center middle"
    text_alignment: "center"
    text_size: "medium"
    text_color: "black"
    subheading: {"text":"","lang_params":[]}
    title: {"text":"New Collection","lang_params":[]}
    description: {"text":"<p>Tell your campaign through images</p>","lang_params":[]}
    image_link: {url_type:"",url_value:"",object_id:"",object_title:""}
    button_text: {"text":"Shop now","lang_params":[]}
    button_link: (同 image_link)
    button_style: "f-button--primary", button_size: " "
    second_button_text: {"text":"","lang_params":[]}
    second_button_link: (同 image_link)
    second_button_style: "f-button--primary", second_button_size: " "
    show_footer: false, footer_alignment: "end"
    footer_text: {"text":"New Collection","lang_params":[]}
    footer_button: {"text":"Shop Now","lang_params":[]}
    footer_link: (同 image_link)
    enable_preload_image: null

block_order: ["slider_item_1","slider_item_2","slider_item_3"]
```

---

## 2. rich-text (富文本)

```
type: rich-text
name: {"text":"富文本","lang_params":{"en":"Rich text","tw":"富文本"}}

settings:
  cardID, visibility: true, container: "container-fluid"
  color_scheme: "default"
  content_alignment: "center"
  image_1/image_2/image_3: (空图片格式)
  padding_top: 52, padding_bottom: 52
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 3 items (heading, text, button) — 内部结构块，非用户可见子卡片
  [0] type=heading, name={"text":"标题","lang_params":{"en":"Heading","tw":"標題"}}
      settings: heading: {"text":"Talk about your brand","lang_params":[]}, heading_size: "h2"
  [1] type=text, name={"text":"文本","lang_params":{"en":"Text","tw":"文本"}}
      settings: text: {"text":"<p>...</p>","lang_params":[]}
  [2] type=button, name={"text":"按钮","lang_params":{"en":"Button","tw":"按鈕"}}
      settings: button_label: {"text":"Shop Collection","lang_params":[]}
                button_link: {url_type:"",url_value:"",object_id:"",object_title:""}
                button_style: "f-button--link", button_size: " "

block_order: ["heading_1","text_2","button_3"]
```

---

## 3. gallery (图片画廊)

```
type: gallery
name: {"text":"图片画廊","lang_params":{"en":"Gallery images","tw":"圖片畫廊"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"Heading","lang_params":[]}
  heading_size: "h3"
  subheading: {"text":"","lang_params":[]}
  description: {"text":"","lang_params":[]}
  header_alignment: "center"
  column_count: 4, mobile_columns: "2"
  image_ratio: "1/1", gap: 0
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 8 items, type=image, name={"text":"图片","lang_params":{"en":"Image","tw":"圖片"}}
  settings:
    image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
    link: {url_type:"",url_value:"",object_id:"",object_title:""}

block_order: ["image_1","image_2",...,"image_8"]
```

---

## 4. testimonials (客户评价)

```
type: testimonials
name: {"text":"客户评价","lang_params":{"en":"Testimonials","tw":"客戶評價"}}

settings:
  cardID, visibility: true, container: "w-full", color_scheme: null
  heading: {"text":"What People Are Saying","lang_params":[]}
  heading_size: "h3"
  subheading: {"text":"","lang_params":[]}
  description: {"text":"","lang_params":[]}
  header_alignment: "center"
  design: "testimonials-1"
  show_stars: true, autorotate: false, show_navigation: false, show_pagination: true
  star_color: "#000", item_color_scheme: null
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 6 items, type=testimonial
  name: {"text":"客户评价","lang_params":{"en":"Testimonial","tw":"客戶評價"}}
  settings:
    title: {"text":"Love it so much","lang_params":[]}
    description: {"text":"<p>...</p>","lang_params":[]}
    footer: {"text":"<p>Dean D. US</p>","lang_params":[]}
    image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
    image_text: {"text":"","lang_params":[]}
    image_link: {url_type:"",url_value:"",object_id:"",object_title:""}
    product: {section_item_type:"product",section_item_param:{id:""},section_item_data:""}

block_order: ["testimonial_1","testimonial_2",...,"testimonial_6"]
```

---

## 5. icon-box (特色促销 / Feature)

```
type: icon-box
name: {"text":"特色促销","lang_params":{"en":"Featured promotion","tw":"特色促銷"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"Designed for Your Comfort","lang_params":[]}
  heading_size: "h3"
  subheading: {"text":"","lang_params":[]}
  description: {"text":"","lang_params":[]}
  header_alignment: "center"
  item_per_row: 3, item_gap: 30, item_gap_mobile: 10
  pcard_image_ratio: " ", card_style: "vertical", image_max_width: "70px"
  content_alignment: "center", hover_effect: "scaling-up"
  enable_slider: false, show_pagination: false, show_navigation: false
  use_scroll_mobile: true, use_grid_column_mb: false
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 3 items, type=iconbox
  name: {"text":"功能","lang_params":{"en":"Feature","tw":"功能"}}
  settings:
    card_color_scheme: null
    image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
    image_by_url: null
    title: {"text":"Standard Shipping Worldwide","lang_params":[]}
    description: {"text":"<p>Tell about your service.</p>","lang_params":[]}
    link: {url_type:"",url_value:"",object_id:"",object_title:""}
    button_label: {"text":"","lang_params":[]}
    button_link: {url_type:"",url_value:"",object_id:"",object_title:""}
    button_style: "f-button--link", button_size: " "

block_order: ["iconbox_1","iconbox_2","iconbox_3"]
```

---

## 6. collage-tabs (组合Tab)

```
type: collage-tabs
name: {"text":"组合Tab","lang_params":{"en":"Collage tabs","tw":"組合Tab"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  desktop_navigation_alignment: "center"
  desktop_image_position: "left"
  desktop_image_width: 50
  image_aspect_ratio: "adapt"
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 2 items, type=tab
  name: {"text":"Tab","lang_params":{"en":"Tab","tw":"Tab"}}
  settings:
    tab_color_scheme: null
    navigation_title: {"text":"Tab 1","lang_params":[]}
    image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
    heading: {"text":"Collage tab heading","lang_params":[]}
    heading_size: "h2"
    subheading: {"text":"","lang_params":[]}
    description: {"text":"<p>...</p>","lang_params":[]}
    text_alignment: "center"
    button_label: {"text":"Button text","lang_params":[]}
    button_link: {url_type:"",url_value:"",object_id:"",object_title:""}
    button_style: "f-button--primary"

block_order: ["tab_1","tab_2"]
```

---

## 7. collapsible-tabs (可折叠Tab)

```
type: collapsible-tabs
name: {"text":"可折叠Tab","lang_params":{"en":"Collapsible tabs","tw":"可折疊Tab"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
  image_position: null, column_gap: 100
  heading: {"text":"","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}, description: {"text":"","lang_params":[]}
  header_alignment: "center"
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 2 items, type=item
  name: {"text":"自定义内容","lang_params":{"en":"Custom content","tw":"自訂內容"}}
  settings:
    header: {"text":"Collapsible tab heading","lang_params":[]}
    text_size: null
    content: {"text":"<p>...</p>","lang_params":[]}
    open: null

block_order: ["item_1","item_2"]
```

---

## 8. press (媒体报道)

```
type: press
name: {"text":"媒体报道","lang_params":{"en":"Press","tw":"媒體報導"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"Featured in","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}, description: {"text":"","lang_params":[]}
  header_alignment: "center"
  show_divider: null, autoplay: null
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 6 items, type=news
  name: {"text":"新闻媒体","lang_params":{"en":"Newspaper","tw":"新聞媒體"}}
  settings:
    title: {"text":"<p>Super class, cute, comfortable...</p>","lang_params":[]}
    image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
    image_width: "150px"

block_order: ["news_1","news_2",...,"news_6"]
```

---

## 9. image-with-text (图文模块)

```
type: image-with-text
name: {"text":"图文模块","lang_params":{"en":"Image with text","tw":"圖文模塊"}}
blocks: [] (无子卡片)

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}
  item_gap: 100, item_gap_mobile: 30
  layout: "left", image_column_size: "6"
  image_overlap: null, show_image_reverse: null
  hover_effect: false, image_animation: "none"
  image: {src:"",alt:{text:"",lang_params:[]},width:"",height:"",ratio:"",type:""}
  link: {url_type:"",url_value:"",object_id:"",object_title:""}
  image_2: (同上), link_2: (同上)
  second_image_offset_top: 10
  title: {"text":"Image with text","lang_params":[]}
  sub_title: {"text":"","lang_params":[]}
  text: {"text":"<p>Pair large text with an image...</p>","lang_params":[]}
  text_size: "medium", content_alignment: "left"
  button_label: {"text":"Shop Collection","lang_params":[]}
  button_link: {url_type:"",url_value:"",object_id:"",object_title:""}
  button_style: "f-button--link", button_size: " "
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""
```

---

## 10. promotion-banner (宣传横幅)

```
type: promotion-banner
name: {"text":"宣传横幅","lang_params":{"en":"Promotion banner","tw":"宣傳橫幅"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  background: (图片), mb_background: (图片)
  heading: {"text":"Talk about your brand","lang_params":[]}, heading_size: "h2"
  text: {"text":"<p>...</p>","lang_params":[]}
  content_alignment: "left"
  banner_url: {url_type:"",url_value:"",object_id:"",object_title:""}
  button_label: {"text":"Shop Collection","lang_params":[]}
  button_style: "f-button--primary", button_size: " "
  padding_top: 70, padding_bottom: 70
  animations: "inherit", enable_preload_image: null
  custom_class: null, custom_css: ""

blocks: 1 item, type=promotion
  name: "Promotion"
  settings:
    subheading: {"text":"20% Off","lang_params":[]}
    heading: {"text":"SALE","lang_params":[]}
    text_alignment: "center"

block_order: ["promotion_1"]
```

---

## 11. countdown-timer (倒计时器)

```
type: countdown-timer
name: {"text":"倒计时器","lang_params":{"en":"Countdown timer","tw":"倒計時器"}}
blocks: [] (无子卡片)

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  align: "center"
  background_image: (图片), mb_image: (图片)
  background_in_container: false, enable_parallax: false, parallax_direction: "vertical"
  use_image_as_background: false
  heading: {"text":"Hurry up! Sale end in","lang_params":[]}
  description: {"text":"","lang_params":[]}
  time: "", heading_size: "h3"
  button_label: {"text":"Shop now","lang_params":[]}
  button_link: {url_type:"",url_value:"",object_id:"",object_title:""}
  button_style: "f-button--white", button_size: " "
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""
```

---

## 12. video (视频)

```
type: video
name: {"text":"视频","lang_params":{"en":"Video","tw":"視頻"}}
blocks: [] (无子卡片)

settings:
  cardID, visibility: true, container: "w-full", color_scheme: null
  video_type: "__THEME_NATIVE_VIDEO_TYPE__"
  __THEME_NATIVE_VIDEO_FIELD__: {src:"",alt:{text:"",lang_params:[]}}
  video_link: {id:"_9VUPq3SxOc",type:"youtube",url:"https://..."}
  ratio: "16:9"
  image: (图片)
  video_title: {"text":"","lang_params":[]}, text_size: "medium", text_color: "inherit"
  play_style: "solid", play_size: "medium", width: "650px"
  autoplay: false, loop: false, muted: false, show_controls: false
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""
```

---

## 13. video-hero (视频主图区)

```
type: video-hero
name: {"text":"视频主图区","lang_params":{"en":"Video hero","tw":"視頻主圖區"}}
blocks: [] (无子卡片)

settings:
  cardID, visibility: true, container: "w-full", color_scheme: null
  hero_size: "adapt", video_ratio: "21/9", show_overlay: true
  video_type: "__THEME_NATIVE_VIDEO_TYPE__", __THEME_NATIVE_VIDEO_FIELD__: (视频), video_url: (YouTube)
  content_in_container: false, content_position: "center middle"
  text_alignment: "center", text_size: "medium", text_color: "white"
  title: {"text":"Image with text overlay","lang_params":[]}
  subtitle: {"text":"","lang_params":[]}
  text: {"text":"<p>...</p>","lang_params":[]}
  button_label: {"text":"Shop now","lang_params":[]}
  button_link: {url_type:"",url_value:"",object_id:"",object_title:""}
  button_style: "f-button--primary", button_size: " "
  button_label_2: (空), button_link_2: (空), button_style_2: "f-button--primary", button_size_2: " "
  use_content_above: false
  animations: "inherit", custom_class: null, custom_css: ""
```

---

## 14. hotspots-image (热点图片)

```
type: hotspots-image
name: {"text":"热点图片","lang_params":{"en":"Hotspots image","tw":"熱點圖片"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  image: (图片), mobile_image: (图片)
  image_max_width: 32, heading_size: "h4"
  padding_top: 50, padding_bottom: 50
  animations: "inherit", enable_bg_zoom_effect: true
  custom_class: null, custom_css: ""

blocks: 3 items, type=hotspot
  name: {"text":"热点","lang_params":{"en":"Hotspot","tw":"熱點"}}
  settings:
    top: 30, left: 48, m_top: 13, m_left: 66
    image: (图片)
    heading: {"text":"Talk about your brand","lang_params":[]}
    text: {"text":"<p>...</p>","lang_params":[]}

block_order: ["hotspot_1","hotspot_2","hotspot_3"]
```

---

## 15. custom-content (自定义版块)

```
type: custom-content
name: {"text":"自定义版块","lang_params":{"en":"Custom content","tw":"自定義板塊"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"自定义内容","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}, description: {"text":"","lang_params":[]}
  header_alignment: "center"
  content_color_scheme: null
  background_image: (图片), background_image_mobile: (图片)
  enable_parallax: false, parallax_direction: "vertical"
  gap: 30, gap_mobile: 16, use_scroll_mobile: false
  padding_top: 50, padding_bottom: 50
  custom_class: null, custom_css: ""

blocks: 1 item, type=text
  name: {"text":"文本","lang_params":{"en":"Text","tw":"文字"}}
  settings:
    title: {"text":"Talk about your brand","lang_params":[]}
    subheading: {"text":"","lang_params":[]}
    text: {"text":"<p>...</p>","lang_params":[]}
    width: "100%", alignment: "center", align_text: "center"
    text_size: "medium", text_color: "inherit"
    button_label: {"text":"","lang_params":[]}
    button_link: (url格式)
    button_style: "f-button--primary", button_size: " "
    animations: "inherit"

block_order: ["text_1"]
```

---

## 16. scrolling-promotion (滚动促销)

```
type: scrolling-promotion
name: {"text":"滚动促销","lang_params":{"en":"Scrolling promotion","tw":"滾動促銷"}}

settings:
  cardID, visibility: true, container: "w-full"
  direction: "left", speed: 30, item_gap: 50, item_gap_mobile: 30
  color_scheme: null
  padding_top: 40, padding_bottom: 40
  custom_class: null, custom_css: ""

blocks: 4 items, type=image
  name: {"text":"图片","lang_params":{"en":"Image","tw":"圖片"}}
  settings:
    image: (图片)
    image_height: 120
    image_link: (url格式)

block_order: ["image_1","image_2","image_3","image_4"]
```

---

## 17. multiple-image-with-text (多图文组合)

```
type: multiple-image-with-text
name: {"text":"多图文组合","lang_params":{"en":"Multiple image with text","tw":"多圖文組合"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}
  header_alignment: "center"
  column_gap: 100, column_gap_mobile: 16
  show_pagination: false, show_navigation: true, autorotate: false, autorotate_speed: 5
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 3 items, type=image_with_text
  name: {"text":"图文组合","lang_params":{"en":"Image with text","tw":"圖文組合"}}
  settings:
    color_scheme: null
    image: (图片)
    title: {"text":"Talk about your brand","lang_params":[]}
    sub_title: {"text":"","lang_params":[]}
    text: {"text":"<p>...</p>","lang_params":[]}
    text_size: "medium", text_alignment: "left"
    button_label: {"text":"Button label","lang_params":[]}
    button_link: (url格式)
    button_style: "f-button--link", button_size: " "

block_order: ["image_with_text_1","image_with_text_2","image_with_text_3"]
```

---

## 18. image-with-text-1 (图片卡片)

```
type: image-with-text-1
name: {"text":"图片卡片","lang_params":{"en":"Image cards","tw":"圖片卡片"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  heading: {"text":"Featured collection","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}, description: {"text":"","lang_params":[]}
  header_alignment: "center"
  layout: "layout_1", gap: 30, use_scroll_mobile: true, mobile_gap: 10
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 5 items, type=item
  name: {"text":"横幅","lang_params":{"en":"Banner","tw":"橫幅"}}
  settings:
    color_scheme: null
    image: (图片), mobile_image: (图片)
    link: (url格式)
    content_position: "center_center", content_alignment: "center"
    text_size: "medium", text_color: "black"
    title: {"text":"Image card","lang_params":[]}
    subtitle: {"text":"","lang_params":[]}
    button_label: {"text":"Shop now","lang_params":[]}
    button_style: "f-button--primary", button_size: " "
    button_fixed: false

block_order: ["item_1","item_2","item_3","item_4","item_5"]
```

---

## 19. image-with-text-2 (图文叠加)

```
type: image-with-text-2
name: {"text":"图文叠加","lang_params":{"en":"Image with text overlay","tw":"圖文疊加"}}
blocks: [] (无子卡片)

settings: (类似 video-hero，但用静态 image 代替 video)
  cardID, visibility: true, container: "w-full", color_scheme: null
  hero_size: "adapt", show_overlay: true
  image: (图片), image_link: (url格式)
  parallax: false, parallax_direction: "vertical"
  content_in_container: false, content_position: "center middle"
  text_alignment: "center", text_size: "medium", text_color: "white"
  title: {"text":"Image with text overlay","lang_params":[]}
  subtitle: {"text":"","lang_params":[]}
  text: {"text":"<p>...</p>","lang_params":[]}
  button_label: {"text":"Shop now","lang_params":[]}
  button_link: (url格式), button_style: "f-button--primary", button_size: " "
  text_alignment_mobile: "center"
  mb_image: (图片)
  use_content_above: false
  padding_top: 0, padding_bottom: 0
  animations: "inherit", enable_bg_zoom_effect: true
  custom_class: null, custom_css: ""
```

---

## 20. image-comparison (之前/之后图像滑块)

```
type: image-comparison
name: {"text":"之前/之后图像滑块","lang_params":{"en":"Before/after image slider","tw":"之前/之後影像滑桿"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: "default"
  heading: {"text":"Before/after image slider","lang_params":[]}, heading_size: "h3"
  subheading: {"text":"","lang_params":[]}, description: {"text":"Talk about your brand","lang_params":[]}
  header_alignment: "center"
  layout: "horizontal", image_height: "adapt"
  padding_top: 50, padding_bottom: 50
  enable_preload_image: null, custom_class: null, custom_css: ""

blocks: 2 items, type=image
  name: {"text":"之前/之后图像滑块","lang_params":{"en":"Before/after image slider","tw":"之前/之後影像滑桿"}}
  settings:
    image: (图片), image_mobile: (图片)
    heading: {"text":"Before","lang_params":[]}

block_order: ["image_1","image_2"]
```

---

## 21. empty-space (空白区域)

```
type: empty-space
name: {"text":"空白区域","lang_params":{"en":"Empty space","tw":"空白區域"}}
blocks: [], block_order: []

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  show_divider_line: true, divider_style: null, divider_height: 1
  padding_top: 50, padding_bottom: 50
  custom_class: null, custom_css: ""
```

---

## 22. promotion-countdown-timer (促销倒计时器)

```
type: promotion-countdown-timer
name: {"text":"促销倒计时器","lang_params":{"en":"Promotion countdown timer","tw":"促銷倒數計時器"}}

settings:
  cardID, visibility: true, container: "container-fluid", color_scheme: null
  background_in_container: false
  padding_top: 50, padding_bottom: 50
  animations: "inherit", custom_class: null, custom_css: ""

blocks: 3 items
  [0] type=text, name:"Text"
      settings: text_alignment:"left", subheading:{"text":"","lang_params":[]}
                heading:{"text":"Talk about your brand","lang_params":[]}, heading_size:"h3"
                text:{"text":"<p>...</p>","lang_params":[]}
  [1] type=countdown, name:"Countdown timer"
      settings: text_alignment:"center", time:"2023-12-26 23:00:00"
  [2] type=button, name:"Button"
      settings: text_alignment:"right", button_label:"Shop Collection"
                button_link:(url), button_style:"f-button--secondary", button_size:" "

block_order: ["text_1","countdown_2","button_3"]
```

---

## 通用字段速查

| 字段类型 | 格式 |
|----------|------|
| 文本 | `{"text":"内容","lang_params":[]}` |
| 图片 | `{"src":"","alt":{"text":"","lang_params":[]},"width":"","height":"","ratio":"","type":""}` |
| 链接 | `{"url_type":"","url_value":"","object_id":"","object_title":""}` |
| 自定义URL | `{"url_type":8,"url_value":"#","object_id":"","object_title":""}` |
| 颜色方案 | section: `"default"` 或 `null`; block: `null` |
| 按钮样式 | `"f-button--primary"`, `"f-button--secondary"`, `"f-button--white"`, `"f-button--link"` |
| 按钮尺寸 | `" "` (空格 = 默认) |
| 标题大小 | `"h1"`, `"h2"`, `"h3"`, `"h4"` |
| 容器 | `"container-fluid"` 或 `"container"` (禁止 `"w-full"` 除非是 slider/video-hero 等全宽类型) |
| block name | `{"text":"中文","lang_params":{"en":"English","tw":"繁体"}}` |

/**
 * gen-index.js — 重新生成 API 索引与意图映射
 *
 * 用法: node scripts/proxy/gen-index.js
 * 产物: docs/api-index.md（模块/API 总索引）、docs/api-intent.json（意图路由数据）
 * 原则: schema 是唯一数据源；新增 API 只需改 schema，再运行本脚本。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SCHEMAS = path.join(ROOT, 'docs', 'schemas');

function loadModules() {
  const modules = [];
  for (const f of fs.readdirSync(SCHEMAS).filter((x) => x.endsWith('.json')).sort()) {
    let j;
    try { j = JSON.parse(fs.readFileSync(path.join(SCHEMAS, f), 'utf8')); } catch (_) { continue; }
    const apis = (j.apis || []).filter((a) => a.path && a.path.startsWith('/api/'));
    if (!apis.length) continue;
    modules.push({
      file: f, module: j.module, label: j.label || j.module, status: j.status || 'active', entry: j.entry || '',
      apis: apis.map((a) => ({ id: a.id, label: a.label || a.id, method: a.method, path: a.path, danger: a.danger || false })),
    });
  }
  return modules;
}

// 业务意图（人工整理；apis 必须是 schema 中的真实 id；workflow 指向现有文档）
const CURATED = [
  { intent: ['创建商品', '添加商品', '新增商品', '发布商品'], module: 'products', apis: ['create', 'create_lang'], workflow: 'docs/products/workflow-product-diy.md' },
  { intent: ['编辑商品', '修改商品', '更新商品'], module: 'products', apis: ['update', 'update_columns'], workflow: 'docs/products/workflow-product-diy.md' },
  { intent: ['删除商品', '移除商品'], module: 'products', apis: ['delete'] },
  { intent: ['商品列表', '查询商品', '搜索商品', '商品库存'], module: 'products', apis: ['list', 'update_stock'] },
  { intent: ['商品上下架', '商品状态', '启用商品', '停用商品'], module: 'products', apis: ['update_status'] },
  { intent: ['商品翻译', '翻译商品', '规格翻译', '规格名翻译', '规格值翻译'], module: 'language', apis: ['get-product-translate-data', 'save-product-translate-body', 'get-option-translate', 'save-product-option-translate', 'get-option-item-translate', 'save-product-item-translate'], workflow: 'docs/language/workflow-product-translate.md' },
  { intent: ['商品翻译数据', '获取翻译数据', '保存翻译数据'], module: 'products', apis: ['get_product_translate_data', 'save_product_translate_data'], workflow: '' },
  { intent: ['Google分类', 'Google商品分类', 'google_product_category'], module: 'products', apis: ['google_categorys'], workflow: '' },
  { intent: ['商品标签', '商品Tag', '标签管理', '创建标签'], module: 'product-tag', apis: ['create', 'list', 'info', 'update', 'delete'], workflow: '' },
  { intent: ['上传商品图片', '上传图片', '图片列表', '删除图片'], module: 'base-images', apis: ['upload', 'list', 'delete'] },
  { intent: ['CSV导入商品', '批量导入商品', '导入Shopify商品'], module: 'product-csv-import', apis: [], workflow: 'docs/product-csv-import/shopify-csv-product-import.md' },
  { intent: ['创建专辑', '新建专辑', '商品专辑'], module: 'collections', apis: ['create', 'update'], workflow: 'docs/collections/workflow-collection-batch.md' },
  { intent: ['专辑添加商品', '专辑商品', '专辑移除商品'], module: 'collections', apis: ['update_products', 'unbind_product'] },
  { intent: ['批量专辑', '批量创建专辑', '批量更新专辑'], module: 'collections', apis: ['create'], workflow: 'docs/collections/workflow-collection-batch.md' },
  { intent: ['订单列表', '待处理订单', '查询订单'], module: 'order', apis: ['list-pending', 'list-recalled'] },
  { intent: ['订单详情', '查看订单'], module: 'order', apis: ['info'] },
  { intent: ['订单发货', '发货', '填写物流'], module: 'order', apis: ['fulfill-dispatch', 'fulfill-update-shipping'], workflow: 'docs/order/workflow-ship.md' },
  { intent: ['取消订单', '退款', '订单归档', '修改订单地址'], module: 'order', apis: ['cancel', 'archive', 'archive-cancel', 'address-set'] },
  { intent: ['创建订单', '后台下单', '手动下单'], module: 'order', apis: ['create'], workflow: '' },
  { intent: ['订单备注', '订单标签', '添加订单标签'], module: 'order', apis: ['remark-save', 'tag-add', 'tag-delete'], workflow: '' },
  { intent: ['创建客户', '新增客户', '客户列表', '客户详情'], module: 'customer', apis: ['create', 'list', 'info'] },
  { intent: ['创建博客文章', '博客文章', '编辑博客'], module: 'blog-article', apis: ['create', 'update', 'list'] },
  { intent: ['创建博客专辑', '博客专辑'], module: 'blog-collection', apis: ['create', 'update', 'list'] },
  { intent: ['创建页面', '新建页面', '编辑页面', '页面列表'], module: 'page', apis: ['create', 'update', 'list'], workflow: 'docs/page/workflow-page-diy.md' },
  { intent: ['页面装修', '页面DIY', '装修页面'], module: 'page', apis: ['create', 'update'], workflow: 'docs/page/workflow-page-diy.md' },
  { intent: ['装修主题', '主题装修', '装饰模板', '装修模板', '美化网站'], module: 'theme', apis: ['shop-add-theme', 'shop-rename'], workflow: 'docs/theme.md' },
  { intent: ['主题列表', '店铺模板', '模板列表', '模板中心'], module: 'theme', apis: ['shop-list', 'center-list', 'system-list'] },
  { intent: ['主题文件', '保存主题文件', '文件树'], module: 'theme', apis: ['file-tree', 'file-content-get', 'file-content-save', 'file-delete'] },
  { intent: ['翻译专辑', '翻译页面', '翻译博客', '翻译菜单', '翻译文章', '翻译首页SEO', '首页SEO翻译', 'SEO翻译'], module: 'language', apis: ['get-home-seo-translate', 'save-home-seo-translate'], workflow: 'docs/language.md' },
  { intent: ['多语言设置', '语言设置', '语言列表'], module: 'language', apis: ['config-set', 'save-language', 'shop-languages'] },
  { intent: ['店铺信息', '店铺配置', '站点URL', '时区', '语言货币'], module: 'shop-info', apis: ['languages', 'currencies', 'template_types', 'timezone_list', 'site_base_url', 'country_list', 'phone_codes', 'europe_countries', 'page_types'] },
  { intent: ['下载文件', '文件列表', '上传文件', '文件类型', '删除文件'], module: 'base-download', apis: ['list', 'types', 'upload', 'delete'] },
  { intent: ['系统设置', '基础设置', '高级设置', '缓存设置', '验证码设置'], module: 'system-settings', apis: ['basic_get', 'basic_set', 'advance_get', 'advance_set', 'task_get', 'task_set'] },
  { intent: ['物流设置', '配送区域', '运费规则', '物流方案'], module: 'shipping', apis: ['shipping-create', 'zone-create', 'zone-update'], workflow: 'docs/shipping/workflow-setup.md' },
  { intent: ['税费设置', '税率', '自定义税费'], module: 'tax', apis: ['base-save', 'custom-create', 'custom-update'] },
  { intent: ['支付方式', '系统支付', '支付设置', '支付列表'], module: 'payment', apis: ['list', 'active-list', 'update-status', 'set-top', 'cancel-top', 'info'], workflow: '' },
  { intent: ['生成feed', 'feed自动更新', 'feed设置'], module: 'feed', apis: ['generate', 'change-auto-update'], workflow: '' },
  { intent: ['权限管理', '角色', '操作员'], module: 'permission', apis: ['role-create', 'role-update', 'user-create', 'user-update'] },
  { intent: ['菜单管理', '创建菜单', '菜单树'], module: 'menu', apis: ['create', 'update', 'list'], workflow: 'docs/menu/workflow-build.md' },
  { intent: ['货币设置', '多货币', '汇率'], module: 'currency', apis: ['get', 'set', 'get-rate', 'all-currencies'] },
  { intent: ['SEO设置', '首页SEO'], module: 'siteseo', apis: ['get', 'set'], workflow: 'docs/siteseo.md' },
  { intent: ['GEO优化', 'GEO数据', '生成GEO数据', 'GEO商品数据', 'GEO页面数据', 'GEO博客数据', 'GEO专辑数据', 'GEO开启', 'GEO关闭', 'GEO状态'], module: 'geo', apis: ['get-geo-status', 'enable-geo', 'disable-geo', 'product-save', 'product-list', 'product-info', 'collection-save', 'collection-list', 'page-save', 'page-list', 'blog-collection-save', 'blog-collection-list', 'article-save', 'article-list'], workflow: 'docs/workflows/geo/index.md' },
  { intent: ['Google SEO', 'Google SEO设置', 'Google SEO结构化数据', '结构化数据', 'SEO结构化数据', 'Google 结构化数据'], module: 'goseo', apis: ['get', 'set'], workflow: 'docs/goseo.md' },
  { intent: ['自定义文件', '创建文件', 'robots.txt', 'robots文件', '爬虫协议文件', '验证文件', '支付验证', '自定义URL路径', '静态页面文件'], module: 'customfile', apis: ['list', 'create', 'update', 'change-status', 'delete'], workflow: 'docs/customfile.md' },
  { intent: ['商品移入换图', '移入换图', '商品悬停换图', '悬停切换图片', '鼠标悬停换图'], module: 'prodtwoimage', apis: ['get', 'set'], workflow: 'docs/prodtwoimage.md' },
  { intent: ['优惠券', '创建优惠券', '优惠券列表', '优惠券统计'], module: 'coupon', apis: ['create', 'update', 'list', 'statistics-all'] },
  { intent: ['数据统计', '销售排行', '订单统计', '客户统计', '图表'], module: 'statistics', apis: ['product-sales', 'variant-sales', 'order', 'customer', 'product'] },
  { intent: ['邮件模板', '邮件通知', '短信配置', '消息通知'], module: 'notice', apis: ['email-config-get', 'email-config-set', 'sms-config-get', 'sms-config-set', 'categorys', 'types', 'theme-list'] },
  { intent: ['刷新缓存', '清除缓存'], module: 'shop-info', apis: ['reflush_cache'], workflow: 'docs/shop-info/reflush_cache.md' },
  { intent: ['AI生成图片', 'AI图片', '文生图'], module: 'image-gen', apis: [], workflow: 'docs/image-gen.md' },
  { intent: ['B2B询盘', '询盘列表', '询盘配置'], module: 'shopb2b', apis: ['list', 'info', 'save', 'change-status', 'config-get', 'config-set'] },
  { intent: ['B2C询盘', 'B2C商品询盘', '商品询盘管理'], module: 'b2cinquire', apis: ['config-get', 'config-set', 'list', 'info', 'save', 'change-status', 'soft-delete', 'recover'], workflow: 'docs/b2cinquire.md' },
  { intent: ['sitemap', '网站地图', '生成sitemap', 'sitemap.xml'], module: 'sitemap', apis: ['get-info', 'generate'], workflow: 'docs/sitemap.md' },
  { intent: ['商品组', '商品组管理', '创建商品组', '商品组商品'], module: 'prodgroup', apis: ['list', 'info', 'create', 'update', 'delete', 'product-list', 'add-product', 'delete-product', 'custom-title'], workflow: 'docs/prodgroup.md' },
  { intent: ['商品附加属性', '附加属性', '商品属性管理', '设置商品属性'], module: 'prodattr', apis: ['get', 'set', 'attr-list', 'attr-select-list', 'attr-info', 'attr-create', 'attr-update', 'attr-delete', 'attr-and-items', 'items-list', 'items-save', 'items-save-all', 'items-delete', 'mutil-product-set-attr'], workflow: 'docs/prodattr.md' },
  { intent: ['商品组合购买', '组合购买', '搭配组合', '搭配购买'], module: 'groupbuy', apis: ['list', 'info', 'create', 'update', 'delete', 'select-list', 'product-list', 'add-and-delete-product', 'delete-product'], workflow: 'docs/groupbuy.md' },
  { intent: ['商品常见问答', '商品FAQ', '常见问答', 'FAQ管理'], module: 'prodfaq', apis: ['get', 'set', 'list', 'info', 'create', 'update', 'delete', 'change-status'], workflow: 'docs/prodfaq.md' },
  { intent: ['cloudflare saas', 'CF SaaS', 'Cloudflare配置'], module: 'cfsaas', apis: ['get', 'set'], workflow: 'docs/cfsaas.md' },
  { intent: ['商品浏览记录', '浏览记录', '历史浏览'], module: 'prodviewed', apis: ['get', 'set'], workflow: 'docs/prodviewed.md' },
  { intent: ['商品视频', '商品视频配置', '视频播放设置'], module: 'prodvideo', apis: ['get', 'set', 'image-icon-position', 'image-icon-size'], workflow: 'docs/prodvideo.md' },
  { intent: ['商品规格多图', '规格多图', '变体多图'], module: 'variantmutilimage', apis: ['get', 'set'], workflow: 'docs/variantmutilimage.md' },
  { intent: ['商品自定义属性', '自定义属性', '加购属性'], module: 'additionattr', apis: ['list', 'info', 'save', 'delete', 'select-list', 'products', 'add-and-delete-products', 'delete-products'], workflow: 'docs/additionattr.md' },
  { intent: ['尺码表', '尺码表管理', '尺码图'], module: 'sizechart', apis: ['get', 'set', 'unit-info', 'unit-ratio', 'list', 'info', 'create', 'update', 'change-status', 'delete'], workflow: 'docs/sizechart.md' },
  { intent: ['商品规格图片', '规格图片', '变体图片'], module: 'variantimage', apis: ['get', 'set'], workflow: 'docs/variantimage.md' },
  { intent: ['商品说明文件下载', '说明书下载', '文件下载管理'], module: 'proddlfile', apis: ['list', 'info', 'create', 'update', 'delete', 'product-list', 'add-and-delete-product', 'delete-product'], workflow: 'docs/proddlfile.md' },
  { intent: ['商品批发价格', '批发价格', '批发价'], module: 'wholesale', apis: ['get', 'set'], workflow: 'docs/wholesale.md' },
  { intent: ['商品属性色卡', '色卡', '色卡管理'], module: 'colorcard', apis: ['get', 'set', 'list', 'info', 'create', 'update', 'delete'], workflow: 'docs/colorcard.md' },
  { intent: ['商品专辑列表', '专辑列表页', '专辑过滤'], module: 'prodcollection', apis: ['get', 'set', 'custom-filter-list', 'custom-filter-info', 'custom-filter-create', 'custom-filter-update', 'custom-filter-delete', 'collections-list', 'collections-info', 'collections-create', 'collections-update', 'collections-delete'], workflow: 'docs/prodcollection.md' },
  { intent: ['云存储', '存储配置', '图片存储'], module: 'cloudstorage', apis: ['get', 'set', 'aliyun-bucket-list', 'cos-bucket-list', 'storage-engines', 'image-press-rates'], workflow: 'docs/cloudstorage.md' },
  { intent: ['商品列表描述', '列表描述', '列表属性'], module: 'prodlistattr', apis: ['get', 'set', 'positions'], workflow: 'docs/prodlistattr.md' },
  { intent: ['专辑商品广告', '专辑广告', '商品广告位'], module: 'colladvertise', apis: ['list', 'info', 'create', 'update', 'change-status', 'delete'], workflow: 'docs/colladvertise.md' },
  { intent: ['专辑规格主图', '规格主图', '专辑规格图'], module: 'collvariantimage', apis: ['get', 'set'], workflow: 'docs/collvariantimage.md' },
  { intent: ['商品加购限制', '加购限制', '最低起购金额'], module: 'cartlimit', apis: ['get', 'set'], workflow: 'docs/cartlimit.md' },
  { intent: ['屏蔽价格', '隐藏价格', '价格屏蔽'], module: 'blockprice', apis: ['get', 'set'], workflow: 'docs/blockprice.md' },
  { intent: ['商品详情页运费', '详情页运费', '运费方案'], module: 'prodshipping', apis: ['get', 'set', 'list', 'info', 'create', 'update', 'change-status', 'delete'], workflow: 'docs/prodshipping.md' },
  { intent: ['购物车悬浮栏', '悬浮购物车', '底部购物车'], module: 'fixedcart', apis: ['get', 'set'], workflow: 'docs/fixedcart.md' },
  { intent: ['虚拟物流', '虚拟物流节点', '备货流程'], module: 'virtualshipping', apis: ['get', 'set', 'list', 'info', 'create', 'update', 'delete'], workflow: 'docs/virtualshipping.md' },
  { intent: ['弹窗公告', '弹窗活动', '订阅弹窗', '弹窗管理'], module: 'popup', apis: ['list', 'info', 'types', 'create', 'update', 'delete', 'change-status', 'copy', 'get-rebate-info'], workflow: 'docs/popup.md' },
  { intent: ['满减活动', '满减', '满减优惠', '满减活动管理'], module: 'rebate', apis: ['types', 'list', 'info', 'create', 'update', 'copy', 'end'], workflow: 'docs/rebate.md' },
  { intent: ['电商平台导流', '平台导流', '第三方平台', '导流平台'], module: 'thirdbuy', apis: ['get', 'set', 'platform-list', 'platform-info', 'platform-sort', 'platform-add-mutil', 'platform-update', 'platform-delete', 'platform-product-list', 'platform-product-update', 'platform-product-update-url', 'platform-update-country-info', 'update-coupon', 'update-coupon-mutil', 'platform-type-list', 'platform-types', 'platform-type-info', 'platform-type-save', 'platform-type-delete'], workflow: 'docs/thirdbuy.md' },
  { intent: ['专辑商品动态排序', '专辑动态排序', '商品动态排序', 'showspu'], module: 'collsort', apis: ['get', 'set'], workflow: 'docs/collsort.md' },
  { intent: ['商品购买弹幕', '购买弹幕', '弹幕', '购买弹幕配置'], module: 'barrage', apis: ['get', 'set'], workflow: 'docs/barrage.md' },
  { intent: ['自定义代码', '自定义JS', '注入代码', 'script标签', '第三方代码'], module: 'scripttag', apis: ['list', 'info', 'save', 'delete'], workflow: 'docs/scripttag.md' },
  { intent: ['图片格式转webp', '图片转webp', 'webp转换', 'webp'], module: 'imagetowebp', apis: ['get', 'set', 'add-task'], workflow: 'docs/imagetowebp.md' },
  { intent: ['地址信息自动补全', '地址自动补全', '收货地址补全', 'Google地址补全'], module: 'autoaddress', apis: ['get', 'set'], workflow: 'docs/autoaddress.md' },
  { intent: ['商品评论汇总', '评论汇总', '评论瀑布流', '评论菜单'], module: 'prodreview', apis: ['get', 'set', 'list', 'info', 'save', 'delete'], workflow: 'docs/prodreview.md' },
  { intent: ['节日装扮', '节日装饰', '节日氛围', '节日头饰'], module: 'atmosphere', apis: ['list', 'info', 'save', 'delete', 'change-status'], workflow: 'docs/atmosphere.md' },
  { intent: ['google插件', 'google analysis', 'google advertise', 'google ads', 'google feed', 'GMC feed', 'Google Analytics', 'GA配置', '谷歌广告'], module: 'google', apis: ['analysis-get', 'analysis-set', 'advertise-get', 'advertise-set', 'advertise-goal-types', 'feed-list', 'feed-info', 'feed-save', 'feed-delete', 'feed-get', 'feed-set'], workflow: 'docs/google.md' },
  { intent: ['facebook', 'facebook像素', 'facebook pixel', 'FB像素', 'facebook feed', 'FB Catalog'], module: 'facebook', apis: ['get', 'set', 'feed-list', 'feed-info', 'feed-save', 'feed-delete'], workflow: 'docs/facebook.md' },
  { intent: ['pinterest', 'pinterest广告', 'pinterest目录', 'pinterest feed', 'pinterest rss'], module: 'pinterest', apis: ['ads-get', 'ads-set', 'catalog-feed-list', 'catalog-feed-info', 'catalog-feed-save', 'catalog-feed-delete', 'rss-feed-list', 'rss-feed-info', 'rss-feed-save', 'rss-feed-delete'], workflow: 'docs/pinterest.md' },
  { intent: ['bing', 'bing广告', 'bing ads', 'UET Tag', 'bing clarity', '微软Clarity', 'bing feed'], module: 'bing', apis: ['ads-get', 'ads-set', 'clarity-get', 'clarity-set', 'feed-list', 'feed-info', 'feed-save', 'feed-delete'], workflow: 'docs/bing.md' },
  { intent: ['tiktok', 'tiktok像素', 'tiktok pixel', 'tk像素', 'tiktok广告'], module: 'tiktok', apis: ['get', 'set'], workflow: 'docs/tiktok.md' },
  { intent: ['ShareASale', 'SAS联盟', 'shareasale配置', '联盟营销'], module: 'shareasale', apis: ['get', 'set'], workflow: 'docs/shareasale.md' },
  { intent: ['GOAFFPRO', 'Goaffpro', 'goaffpro配置', '联盟追踪'], module: 'goaffpro', apis: ['get', 'set'], workflow: 'docs/goaffpro.md' },
  { intent: ['文件上传助手', '上传助手', 'fileupload', '任意文件上传'], module: 'fileupload', apis: ['list', 'upload', 'delete'], workflow: 'docs/fileupload.md' },
  { intent: ['订单小费', '小费', '小费配置', '结账小费'], module: 'ordertips', apis: ['get', 'set'], workflow: 'docs/ordertips.md' },
  { intent: ['订单结账备注', '结账备注', '备注方案'], module: 'orderremark', apis: ['get', 'set', 'list', 'info', 'save', 'delete'], workflow: 'docs/orderremark.md' },
  { intent: ['屏蔽国家访问', '国家屏蔽', '屏蔽国家', '限制国家访问'], module: 'blockaccess', apis: ['get', 'set'], workflow: 'docs/blockaccess.md' },
  { intent: ['商品评论', '评论列表', '评论审核', '评论回复'], module: 'product-review', apis: ['list', 'create', 'update', 'reply', 'publish'] },
  { intent: ['Cookie设置', 'Cookie意见征求', 'Cookie弹窗', 'Cookie同意', 'Cookie政策弹窗'], module: 'gcookie', apis: ['get', 'set'] },
  { intent: ['商品收藏', '收藏配置', '收藏列表', '收藏排行', '收藏Top100'], module: 'prodfavorite', apis: ['get', 'set', 'customer-favorite-list', 'top-100'] },
];

const ADD16_CURATED = [
  { intent: ["商品禁售","禁售方案","商品禁售配置","禁售商品"], module: "prodban", apis: ["change-status","delete","get","info","list","product-list","save","set","update-product"], workflow: "docs/prodban.md" },
  { intent: ["搜索引擎","搜索表","TypeSense","搜索引擎配置","商品搜索表"], module: "searchengines", apis: ["add-sync-task","advance-get","advance-set","create-product-collection","create-upload-image-collection","delete-collections","get-addition-attrs","get-collection-data-info","get-collection-data-list","get-collection-default-addition-attrs","get-collection-default-variant-options","get-collection-exist-languages","get-variant-options","get","list-collections","set"], workflow: "docs/searchengines.md" },
  { intent: ["订单召回","订单强化召回","召回邮件","召回短信","营销活动"], module: "emailrecall", apis: ["activities-delete","activities-info","activities-list","activities-message-delete","activities-message-info","activities-message-list","activities-message-save","activities-save","get","message-email-default-theme","message-email-vars","message-sms-default-theme","message-sms-vars","message-system-example-email-theme","message-template-delete","message-template-info","message-template-list","message-template-save","message-template-select-list","order-info","order-list","set"], workflow: "docs/emailrecall.md" },
  { intent: ["自定义表单","contacts表单","表单字段","表单管理"], module: "contactsform", apis: ["change-position","delete","get","info","list","save","set"], workflow: "docs/contactsform.md" },
  { intent: ["支付安全徽标","安全徽标","信任徽章","trust badge","网站安全"], module: "securepay", apis: ["site-secure-get-page-types","site-secure-get","site-secure-info","site-secure-list","site-secure-popup-get","site-secure-popup-set","site-secure-save","site-secure-set","trust-badge-delete","trust-badge-icon-list","trust-badge-info","trust-badge-list","trust-badge-save"], workflow: "docs/securepay.md" },
  { intent: ["访客国家货币弹窗","国家货币弹窗","自动切换货币","货币弹窗"], module: "autocurrency", apis: ["get","page-types","set"], workflow: "docs/autocurrency.md" },
  { intent: ["webhook","网络钩子","事件推送","webhook订阅"], module: "webhook", apis: ["delete","event-type-select-list","generate-secret-key","get","info","list","log-info","log-list","save","select-list","set","update-event-types"], workflow: "docs/webhook.md" },
  { intent: ["限时促销","秒杀","特价活动","限时特价"], module: "seckill", apis: ["end-task","get-product-list","get-selected-collection-ids","get-selected-collection-product-ids","get-selected-product-ids","info","list","save"], workflow: "docs/seckill.md" },
  { intent: ["日本订单结账页","日本结账","日式结账"], module: "japancheckout", apis: ["get","set"], workflow: "docs/japancheckout.md" },
  { intent: ["会员等级","会员级别","VIP会员","会员等级管理"], module: "customervip", apis: ["delete","enable-all-list","info","list","save"], workflow: "docs/customervip.md" },
  { intent: ["订单保险","保险配置","运输保险","结账保险"], module: "insurance", apis: ["get","set"], workflow: "docs/insurance.md" },
  { intent: ["订单发票","invoice发票","发票模板","发票主题"], module: "orderinvoice", apis: ["example","generate-html-theme","get-default-html-theme","get-html-theme","get","save-html-theme","set"], workflow: "docs/orderinvoice.md" },
  { intent: ["在线聊天","在线客服","livechat"], module: "livechat", apis: ["get","set"], workflow: "docs/livechat.md" },
  { intent: ["facebook登录","FB登录","Facebook登录"], module: "fblogin", apis: ["get","set"], workflow: "docs/fblogin.md" },
  { intent: ["google登录","Google登录","谷歌登录"], module: "googlelogin", apis: ["get","set"], workflow: "docs/googlelogin.md" },
  { intent: ["微信登录","微信分享","微信h5","微信h5登录"], module: "wechat", apis: ["get","set"], workflow: "docs/wechat.md" },
];
CURATED.push(...ADD16_CURATED);

// ---------- 生成 docs/api-index.md ----------
function genIndex(modules) {
  let md = '# WaiMaoYa Skill API 索引\n\n';
  md += '> 自动生成（schema 驱动）。查询：`node scripts/proxy/api-doc.js --module=<模块>` / `--intent=<意图>`。\n\n';
  md += '## 模块一览\n\n| 模块 | label | API 数 | 状态 |\n|------|-------|:---:|:---:|\n';
  for (const m of modules) md += `| \`${m.module}\` | ${m.label} | ${m.apis.length} | ${m.status} |\n`;
  md += '\n---\n\n';
  for (const m of modules) {
    md += `## ${m.label}（\`${m.module}\`）— ${m.apis.length} 个 API\n\n| id | label | method | path |\n|----|-------|:---:|------|\n`;
    for (const a of m.apis) md += `| \`${a.id}\` | ${a.label} | ${a.method} | \`${a.path}\`${a.danger ? ' ⚠️' : ''} |\n`;
    md += '\n';
  }
  require('../base/public-content').writePublicFile(path.join(ROOT, 'docs', 'api-index.md'), md, 'utf8');
}

// ---------- 生成 docs/api-intent.json ----------
function genIntent(modules) {
  const auto = [];
  for (const m of modules) {
    auto.push({ intent: m.label, module: m.module, apis: m.apis.map((a) => a.id), source: 'auto' });
    for (const a of m.apis) auto.push({ intent: a.label, module: m.module, apis: [a.id], source: 'auto' });
  }
  const curated = CURATED.map((c, i) => ({ id: 'intent-' + (i + 1), intents: c.intent, module: c.module, apis: c.apis, workflow: c.workflow || '', source: 'curated' }));
  require('../base/public-content').writePublicFile(path.join(ROOT, 'docs', 'api-intent.json'),
    JSON.stringify({ version: '2', generatedAt: new Date().toISOString().slice(0, 10), auto, curated }, null, 2), 'utf8');
}

const SUMMARY = JSON.parse('{"products":"商品创建/编辑/删除/上下架/库存/SKU/SEO/Google分类/多语言翻译/批量/CSV导入","product-tag":"商品Tag管理（创建/列表/详情/更新/删除，关联商品）","collections":"专辑CRUD、商品绑定/置顶、批量创建更新","blog-article":"博客文章CRUD、发布状态、SEO、翻译","blog-collection":"博客专辑CRUD、文章绑定/置顶","page":"页面CRUD、DIY装修、翻译","customer":"客户CRUD、地址、联系人","order":"订单查询/详情/发货/取消/退款/归档/地址","coupon":"优惠券CRUD、随机码、统计","payment":"支付方式管理（列表/激活/置顶/详情）","feed":"GMC feed生成与自动更新","theme":"主题装修（两段式确认）、模板中心、主题文件","base-images":"图片上传/列表/删除","base-download":"下载文件管理（上传/列表/类型/删除）","language":"语言配置、6类实体翻译工作流","notice":"邮件/短信配置、邮件模板管理、SMTP验证","permission":"角色/操作员管理、资源树","shipping":"物流方案、配送区域、运费规则","tax":"基础税率、自定义税费","url-redirect":"URL重定向CRUD","task":"系统任务管理","statistics":"数据统计、销售排行","menu":"菜单树构建/修补","shopb2b":"B2B询盘管理（B2B专属）","system-settings":"基础/高级/缓存/验证码/国家/结算配置","gcookie":"Cookie意见征求配置","prodfavorite":"商品收藏配置/顾客收藏列表","prodtwoimage":"商品移入换图配置","product-review":"商品评论管理","siteseo":"首页SEO","goseo":"Google SEO结构化数据","customfile":"自定义文件/URL路径","currency":"多货币/汇率配置","shop-info":"店铺信息/init/语言/货币/时区/模板布局/缓存刷新/国家/电话区号/页面类型","b2cinquire":"B2C商品询盘","blockaccess":"屏蔽国家访问：屏蔽指定国家IP访问前台商城（需CF环境）"}');
Object.assign(SUMMARY, {
  "prodban": "商品禁售：按国家/省、支付方式、货运方式设置禁售方案（B2C）",
  "searchengines": "搜索引擎：TypeSense搜索表管理、高级配置、同步任务",
  "emailrecall": "订单强化召回：营销活动/消息模板/发送日志/营销订单召回",
  "contactsform": "contacts自定义表单：表单配置、字段列表、保存删除、排序",
  "securepay": "支付安全徽标：网站安全配置、信任徽章、页面类型",
  "autocurrency": "访客国家货币弹窗：国家确认、货币自动切换（需Cloudflare）",
  "webhook": "webhook订阅与推送、事件类型、验签密钥、推送日志",
  "seckill": "限时促销：活动CRUD、商品专辑选择、字段说明、结束活动",
  "japancheckout": "日本订单结账页配置",
  "customervip": "会员等级：等级列表/详情/保存/删除/启用列表",
  "insurance": "订单保险配置",
  "orderinvoice": "订单发票invoice：配置、发票html主题生成/保存/获取",
  "livechat": "在线聊天（livechat）配置",
  "fblogin": "facebook登录配置",
  "googlelogin": "google登录配置",
  "wechat": "微信h5登录与分享配置",
});
const MANUAL_EXTRA = [
  { module: 'image-gen', label: 'AI 图片生成', summary: 'AI 文生图（yunwu/doubao/duomiapi）', entry: 'docs/image-gen.md', workflow: true },
  { module: 'product-csv-import', label: 'CSV 商品导入', summary: 'Shopify/WaiMaoYa CSV 检测与导入', entry: 'docs/product-csv-import/shopify-csv-product-import.md', workflow: true },
  { module: 'review-csv-import', label: '评论 CSV 导入', summary: '商品评论 CSV 检测与导入', entry: 'docs/review-csv-import/detect.md', workflow: true },
];
const genCapabilities = (modules) => {
  const list = modules.map((m) => ({ module: m.module, label: m.label, apiCount: m.apis.length, summary: SUMMARY[m.module] || '', entry: m.entry || 'docs/' + m.module + '.md' }));
  list.push(...MANUAL_EXTRA);
  require('../base/public-content').writePublicFile(path.join(ROOT, 'docs', 'capabilities.json'), JSON.stringify({ version: '1', generatedAt: new Date().toISOString().slice(0, 10), modules: list }, null, 2), 'utf8');
};

const modules = loadModules();
genIndex(modules);
genIntent(modules);
genCapabilities(modules);
console.log('gen-index: modules=' + modules.length + ', apis=' + modules.reduce((s, m) => s + m.apis.length, 0) + ', curated=' + CURATED.length + ', capabilities=' + (modules.length + MANUAL_EXTRA.length));
